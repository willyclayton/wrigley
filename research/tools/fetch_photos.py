#!/usr/bin/env python3
"""Rebuild the gitignored evidence-photo folder research/img/ from the catalogs.

    python3 -I research/tools/fetch_photos.py [--dry-run | --resolve] [--only PATTERN]...
            [--limit N] [--out DIR] [--delay SECONDS] [--width PX] [--original]
            [--max-wait SECONDS] [--retries N] [--max-mb MB] [--root DIR] [--verbose]

It reads every research/catalog/*.json and research/matches/*.json, works out
which file under research/img/ each record names, and downloads the files that
are missing from the record's `sourceUrl`. A file that exists is never touched.

  --dry-run   no network request and nothing written: which files are present,
              which are missing, and how each missing one would be resolved.
  --resolve   asks the sources for each missing file's image URL and reports
              it, but downloads no photo. This does use the network.

A `sourceUrl` is usually a page, so it is resolved first:

  Wikimedia Commons file page  the Commons API (prop=imageinfo, one title per
                               request). By default the scaled copy the API
                               offers for --width (1600 asked, as the surveys
                               did; the API now answers with its next standard
                               width, 1920, on thumb.wikimedia.org). If that
                               host cannot be reached, or with --original, the
                               full-size original from upload.wikimedia.org is
                               fetched and its SHA-1 checked against the API's.
  Library of Congress item     the item's JSON (?fo=json): the largest JPEG the
                               item lists (usually 1024 px). The TIFF master is
                               taken only when the catalog's file name is a
                               .tif; otherwise its URL is printed in the report.
  Flickr photo page            the Openverse record (api.openverse.org), found
                               by a title + creator search; the bytes come from
                               live.staticflickr.com. Anonymous Openverse use is
                               limited to a few searches a day (10 when this
                               was written), so every answer, and every search
                               made, is kept in
                               <out>/fetch_photos.openverse.json and reused by
                               later runs: the Flickr files arrive over many
                               days, a few per run.
  archive.org item page        the item's metadata: fetched only when it is an
                               image item with exactly one original image. A
                               scanned book or newspaper is reported, because
                               the record does not say which page.
  direct image URL             fetched as it is.
  anything else                reported as unresolved. No URL is ever guessed.

What you get is the source's picture, not always the author's file: crops and
enlargements that were made by hand are not recreated (records that share one
source each get the same uncropped picture, and the report lists them), and a
source can serve a different size from the one first downloaded. Each saved file
is logged with its source in <out>/fetch_photos.log.jsonl.

Network manners: one request at a time, --delay seconds apart, the User-Agent
below and no other identifying header, no cookies, no tokens. HTTP 429 and 5xx
are retried a few times, waiting as long as `Retry-After` asks; a host that asks
for a longer wait than --max-wait, or that keeps refusing, is left alone for the
rest of the run. A host the local proxy refuses is reported as not reachable and
is not tried again. TLS verification is never switched off.

Standard library only. The exit code is 0 even when some files fail: read the
report.
"""

import argparse
import email.utils
import fnmatch
import glob
import hashlib
import http.client
import json
import os
import posixpath
import re
import shutil
import signal
import ssl
import struct
import sys
import tempfile
import time
import urllib.error
import urllib.parse
import urllib.request

USER_AGENT = 'wrigley-model-research/1.0'
IMAGE_EXT = ('.jpg', '.jpeg', '.png', '.gif', '.tif', '.tiff', '.webp')
EXT_FORMAT = {'.jpg': 'jpeg', '.jpeg': 'jpeg', '.png': 'png', '.gif': 'gif',
              '.tif': 'tiff', '.tiff': 'tiff', '.webp': 'webp'}
RETRY_STATUS = (408, 429, 500, 502, 503, 504)
BACKOFF = (5, 15, 45, 90)            # seconds, when the server names no Retry-After
STRIKES = 3                          # rate-limited files in a row before a host is dropped
OPENVERSE_PAGES = 2                  # result pages read per search (20 results each)
OPENVERSE_MISS_DAYS = 30             # a search that was read through is not made again for this long
KINDS = ('commons', 'loc', 'flickr', 'archive', 'direct', 'page', 'none')
KIND_LABEL = {
    'commons': 'Wikimedia Commons file page',
    'loc': 'Library of Congress item',
    'flickr': 'Flickr photo (via Openverse)',
    'archive': 'archive.org item page',
    'direct': 'direct image URL',
    'page': 'page with no resolver',
    'none': 'no usable sourceUrl',
}


def log(msg):
    print(msg, file=sys.stderr, flush=True)


# --------------------------------------------------------------------------
# Reading the catalogs
# --------------------------------------------------------------------------

class Ref:
    """One catalog record that names a photo file."""

    def __init__(self, catalog, name, source, record):
        self.catalog = catalog          # 'research/catalog/early.json'
        self.name = name                # the record's file name, as written
        self.source = source if isinstance(source, str) else ''
        self.title = record.get('title') if isinstance(record.get('title'), str) else ''
        credit = record.get('credit') or record.get('author') or ''
        self.credit = credit if isinstance(credit, str) else ''
        self.kind, self.key, self.why = classify(self.source)


class Target:
    """One file under research/img/ and every record that names it."""

    def __init__(self, rel):
        self.rel = rel                  # path below research/img/, with '/'
        self.refs = []
        self.status = ''                # present | downloaded | would | planned | failed | nourl | limit
        self.group = ''                 # short reason, used to group the report
        self.detail = ''
        self.kind = ''
        self.info = {}

    def sources(self):
        """Usable sources, in record order, without repeats: [(kind, key, raw sourceUrl)]."""
        seen, out = set(), []
        for r in self.refs:
            if r.kind in ('none', 'page'):
                continue
            k = (r.kind, r.key)
            if k not in seen:
                seen.add(k)
                out.append((r.kind, r.key, r.source))
        return out


def looks_like_image(name):
    return isinstance(name, str) and name.strip().lower().endswith(IMAGE_EXT)


def walk(node, key, found, skipped):
    """Collect (file name, sourceUrl, record) from any JSON shape.

    A record is a dict that names its file in `file`, `path` or `photo`
    (catalog rows, the photos inside bars.json, the camera matches). In
    matches/extra.json the research/img path is the dict KEY and `file` is the
    published copy, so a key that is an image path wins.
    """
    if isinstance(node, list):
        for item in node:
            walk(item, None, found, skipped)
        return
    if not isinstance(node, dict):
        return
    name = None
    if looks_like_image(key) and 'sourceUrl' in node:
        name = key
    else:
        for field in ('file', 'path', 'photo'):
            if field in node:
                value, why = node[field], ''
                if looks_like_image(value):
                    name = value
                elif value is None and 'sourceUrl' in node:
                    why = 'no file name (`%s` is null: a candidate photo that was never downloaded)' % field
                elif isinstance(value, str) and 'sourceUrl' in node:
                    why = '`%s` is not an image file name' % field
                if why:
                    skipped[why] = skipped.get(why, 0) + 1
                break
    if name is not None:
        found.append((name.strip(), node.get('sourceUrl'), node))
    for k, v in node.items():
        if isinstance(v, (list, dict)):
            walk(v, k, found, skipped)


def place(name, catalog):
    """Where a record's file lives: ('img', path below research/img) | ('outside', repo path) | ('bad', why).

    Checked against the files on disk: every catalog row whose photo exists is
    found by these rules.
      research/img/x      as written
      img/x               research/img/x            (facade-new.json, park25.json)
      x  or  ../../a/x    relative to research/img/p2/<catalog name>/   (early.json, facade-old.json)
      public/x            a file kept in git, outside research/img: not fetched
    """
    n = name.replace('\\', '/')
    stem = os.path.splitext(os.path.basename(catalog))[0]
    if n.startswith('research/img/'):
        rel = n[len('research/img/'):]
    elif n.startswith('img/'):
        rel = n[len('img/'):]
    elif n.split('/')[0] in ('public', 'src', 'research', 'assets', 'scripts', 'dist'):
        return 'outside', posixpath.normpath(n)
    elif n.startswith('/') or re.match(r'^[A-Za-z]:', n):
        return 'bad', 'absolute path'
    elif '/matches/' in '/' + catalog:
        return 'bad', 'a bare file name in a matches file has no folder'
    else:
        rel = posixpath.join('p2', stem, n)
    rel = posixpath.normpath(rel)
    if rel == '..' or rel.startswith('../') or rel.startswith('/') or rel == '.':
        return 'bad', 'the path leaves research/img'
    return 'img', rel


def classify(source):
    """Sort a sourceUrl: (kind, key, why). `key` is what the resolver needs."""
    text = (source or '').strip()
    if not re.match(r'^https?://', text, re.I):
        return 'none', '', (text or 'empty')
    url = text.split()[0]               # anything after the URL is a note
    try:
        parts = urllib.parse.urlsplit(url)
        host = (parts.hostname or '').lower()
    except ValueError:
        return 'none', '', text
    path = parts.path
    ext = os.path.splitext(path)[1].lower()

    if host in ('commons.wikimedia.org', 'commons.m.wikimedia.org'):
        if path.startswith('/wiki/'):
            title = urllib.parse.unquote(path[len('/wiki/'):]).replace('_', ' ').strip()
            if re.match(r'^(file|image):', title, re.I):
                return 'commons', 'File:' + title.split(':', 1)[1].strip(), ''
            return 'page', url, 'a Commons page that is not a file page (%s)' % title
        return 'page', url, 'a Commons URL that is not a file page'
    if host in ('www.loc.gov', 'loc.gov'):
        m = re.match(r'^/item/([A-Za-z0-9._-]+)/?$', path)
        if m:
            return 'loc', m.group(1), ''
        if path in ('', '/'):
            return 'page', url, 'the Library of Congress home page, not an item (%s)' % text
        return 'page', url, 'a Library of Congress page that is not an item (%s)' % text
    if host == 'flickr.com' or host.endswith('.flickr.com'):
        m = re.match(r'^/photos/[^/]+/(\d+)(?:/.*)?$', path)
        if m:
            return 'flickr', m.group(1), ''
        if path.rstrip('/') == '/photo.gne':
            pid = urllib.parse.parse_qs(parts.query).get('id', [''])[0]
            if pid.isdigit():
                return 'flickr', pid, ''
        return 'page', url, 'a Flickr page that is not one photo'
    if host in ('archive.org', 'www.archive.org'):
        m = re.match(r'^/details/([^/]+)', path)
        if m:
            return 'archive', urllib.parse.unquote(m.group(1)), ''
        if path.startswith('/download/'):
            return 'direct', url, ''
        return 'page', url, 'an archive.org page that is not an item'
    if ext in IMAGE_EXT or host in ('upload.wikimedia.org', 'live.staticflickr.com', 'tile.loc.gov',
                                    'iiif.archive.org') or host.endswith('.staticflickr.com'):
        return 'direct', url, ''
    return 'page', url, 'a page on %s: no resolver for it' % host


def load(root):
    """Read the catalogs. Returns (inputs, targets, outside, unplaced)."""
    paths = sorted(glob.glob(os.path.join(root, 'research', 'catalog', '*.json'))) + \
        sorted(glob.glob(os.path.join(root, 'research', 'matches', '*.json')))
    inputs, targets, outside, unplaced = [], {}, {}, []
    for path in paths:
        catalog = os.path.relpath(path, root).replace(os.sep, '/')
        entry = {'catalog': catalog, 'records': 0, 'skipped': {}, 'error': ''}
        inputs.append(entry)
        try:
            with open(path, encoding='utf-8') as f:
                data = json.load(f)
        except (OSError, ValueError) as e:
            entry['error'] = 'cannot be read as JSON (%s)' % e
            continue
        found = []
        walk(data, None, found, entry['skipped'])
        if not found and not entry['skipped']:
            shape = 'a list of %d rows' % len(data) if isinstance(data, list) else \
                'an object with the keys %s' % ', '.join(list(data)[:6]) if isinstance(data, dict) else 'a value'
            entry['error'] = 'no photo records: %s, none with a `file`, `path` or `photo` image name' % shape
            continue
        for name, source, record in found:
            entry['records'] += 1
            ref = Ref(catalog, name, source, record)
            where, value = place(name, catalog)
            if where == 'img':
                targets.setdefault(value, Target(value)).refs.append(ref)
            elif where == 'outside':
                outside.setdefault(value, []).append(ref)
            else:
                unplaced.append((ref, value))
    return inputs, list(targets.values()), outside, unplaced


# --------------------------------------------------------------------------
# Network
# --------------------------------------------------------------------------

class FetchError(Exception):
    """A request or a resolution failed. `group` is the short reason the report groups by."""

    def __init__(self, group, detail=''):
        Exception.__init__(self, group + (': ' + detail if detail else ''))
        self.group = group
        self.detail = detail


def retry_after(headers):
    """Seconds a `Retry-After` header asks for, or None."""
    value = (headers.get('Retry-After') or '').strip() if headers is not None else ''
    if not value:
        return None
    if re.match(r'^\d+(\.\d+)?$', value):
        return float(value)
    try:
        when = email.utils.parsedate_to_datetime(value)
        return max(0.0, when.timestamp() - time.time())
    except (TypeError, ValueError, OverflowError):
        return None


def span(seconds):
    if seconds >= 5400:
        return '%.1f h' % (seconds / 3600.0)
    if seconds >= 120:
        return '%d min' % round(seconds / 60.0)
    return '%d s' % round(seconds)


class Redirects(urllib.request.HTTPRedirectHandler):
    """Follows redirects as usual and remembers where the last one led, so a refusal names the right host."""

    last = None
    hops = 0

    def redirect_request(self, req, fp, code, msg, headers, newurl):
        new = urllib.request.HTTPRedirectHandler.redirect_request(self, req, fp, code, msg, headers, newurl)
        if new is not None:
            self.last = newurl
            self.hops += 1
        return new


class Net:
    """One request at a time, paced, with polite retries."""

    def __init__(self, delay=1.0, retries=3, max_wait=120.0, timeout=60.0, max_bytes=200 * 2 ** 20):
        self.delay = max(0.0, delay)
        self.retries = max(0, retries)
        self.max_wait = max(0.0, max_wait)
        self.timeout = timeout
        self.max_bytes = max_bytes
        self.last = 0.0
        self.count = {}                 # host -> requests sent
        self.blocked = {}               # host -> why (the proxy refused it)
        self.resting = {}               # host -> (until, why) after rate limiting
        self.strikes = {}               # host -> rate-limited files in a row
        # The default opener: proxy settings from the environment, default TLS
        # verification, redirects followed, no cookie jar.
        self.redirects = Redirects()
        self.opener = urllib.request.build_opener(self.redirects)

    def total(self):
        return sum(self.count.values())

    def _pace(self):
        wait = self.last + self.delay - time.time()
        if wait > 0:
            time.sleep(wait)
        self.last = time.time()

    def _check(self, host):
        if host in self.blocked:
            raise FetchError('host not reachable from here', self.blocked[host])
        if host in self.resting:
            until, why = self.resting[host]
            if time.time() < until:
                raise FetchError('rate-limited', why + ' (not asked again in this run)')
            del self.resting[host]

    def unavailable(self, host):
        """Why `host` will not be asked right now, or ''."""
        try:
            self._check(host)
        except FetchError as e:
            return e.detail
        return ''

    def _strike(self, host, why):
        self.strikes[host] = self.strikes.get(host, 0) + 1
        if self.strikes[host] >= STRIKES and host not in self.resting:
            self.resting[host] = (float('inf'), '%s rate-limited %d files in a row' % (host, self.strikes[host]))
            log('    %s: %d rate-limited files in a row, leaving it alone for the rest of this run'
                % (host, self.strikes[host]))

    def fetch(self, url, sink=None):
        """GET url. Returns (body bytes or None when `sink` is a file path, info dict)."""
        host = (urllib.parse.urlsplit(url).hostname or '').lower()
        self._check(host)
        attempt = 0
        while True:
            self._pace()
            self.count[host] = self.count.get(host, 0) + 1
            request = urllib.request.Request(url, headers={'User-Agent': USER_AGENT, 'Accept': '*/*'})
            wait, why, limited = None, '', False
            self.redirects.last = None
            try:
                with self.opener.open(request, timeout=self.timeout) as response:
                    info = {'url': response.geturl(), 'type': response.headers.get('Content-Type', ''),
                            'status': response.status}
                    length = response.headers.get('Content-Length')
                    if length and length.isdigit() and int(length) > self.max_bytes:
                        raise FetchError('too large', '%s is %.0f MB (limit --max-mb %.0f)'
                                         % (url, int(length) / 2.0 ** 20, self.max_bytes / 2.0 ** 20))
                    sha1, size, chunks = hashlib.sha1(), 0, []
                    out = open(sink, 'wb') if sink else None
                    try:
                        while True:
                            block = response.read(1 << 16)
                            if not block:
                                break
                            size += len(block)
                            if size > self.max_bytes:
                                raise FetchError('too large', '%s is over %.0f MB (limit --max-mb)'
                                                 % (url, self.max_bytes / 2.0 ** 20))
                            sha1.update(block)
                            if out:
                                out.write(block)
                            else:
                                chunks.append(block)
                    finally:
                        if out:
                            out.close()
                    if length and length.isdigit() and int(length) != size:
                        raise http.client.IncompleteRead(b'', int(length) - size)
                    info.update(bytes=size, sha1=sha1.hexdigest())
                    self.strikes[host] = 0
                    return (None if sink else b''.join(chunks)), info
            except urllib.error.HTTPError as e:
                code, asked = e.code, retry_after(e.headers)
                e.close()
                if code not in RETRY_STATUS:
                    raise FetchError('HTTP %d' % code, '%s answered %d %s' % (host, code, e.reason or ''))
                limited = code == 429
                why = '%s answered HTTP %d' % (host, code)
                wait = asked
                if asked is not None:
                    why += ' and asked to wait %s' % span(asked)
            except urllib.error.URLError as e:
                reason = e.reason
                text = str(reason)
                if isinstance(reason, ssl.SSLCertVerificationError) or 'CERTIFICATE_VERIFY_FAILED' in text:
                    raise FetchError('TLS verification failed',
                                     '%s: %s (verification is never switched off; point SSL_CERT_FILE at the '
                                     'right CA bundle)' % (host, text))
                # The host that failed is the one a redirect led to, if there was one.
                real = (urllib.parse.urlsplit(self.redirects.last or url).hostname or host).lower()
                m = re.search(r'Tunnel connection failed: (\d+)\s*(.*)', text)
                if (m and int(m.group(1)) in (403, 407)) or 'allowlist' in text.lower():
                    said = '%s %s' % (m.group(1), m.group(2).strip()) if m else text
                    self.blocked[real] = 'the proxy refused %s (%s)' % (real, said)
                    raise FetchError('host not reachable from here',
                                     ('%s redirected to %s; ' % (host, real) if real != host else '')
                                     + self.blocked[real])
                limited = bool(m and int(m.group(1)) == 429)
                why = '%s: %s' % (real, text)
            except FetchError:
                raise
            except (http.client.HTTPException, OSError) as e:      # reset, timeout, short read
                why = '%s: %s: %s' % (host, type(e).__name__, e)
            # A retryable failure. Our own back-off never exceeds --max-wait; a server that asks for
            # longer than that is left alone until the time it named.
            group = 'rate-limited' if limited else 'network or server error'
            if wait is None:
                wait = min(BACKOFF[min(attempt, len(BACKOFF) - 1)], self.max_wait)
            elif wait > self.max_wait:
                self.resting[host] = (time.time() + wait, why)
                raise FetchError(group, why + ', longer than --max-wait %s' % span(self.max_wait))
            if attempt >= self.retries:
                if limited:
                    self._strike(host, why)
                raise FetchError(group, why + ' (%d tries)' % (attempt + 1))
            attempt += 1
            log('    %s; waiting %s, then try %d of %d' % (why, span(wait), attempt + 1, self.retries + 1))
            time.sleep(wait)

    def json(self, url):
        body, info = self.fetch(url)
        try:
            return json.loads(body.decode('utf-8'))
        except (UnicodeDecodeError, ValueError):
            host = urllib.parse.urlsplit(url).hostname
            raise FetchError('unexpected answer', '%s did not answer with JSON (Content-Type %s)'
                             % (host, info.get('type') or 'not given'))


# --------------------------------------------------------------------------
# Image files
# --------------------------------------------------------------------------

def sniff(head):
    """The image format a file starts with, or None."""
    if head[:3] == b'\xff\xd8\xff':
        return 'jpeg'
    if head[:8] == b'\x89PNG\r\n\x1a\n':
        return 'png'
    if head[:6] in (b'GIF87a', b'GIF89a'):
        return 'gif'
    if head[:4] in (b'II*\x00', b'MM\x00*'):
        return 'tiff'
    if head[:4] == b'RIFF' and head[8:12] == b'WEBP':
        return 'webp'
    return None


def image_info(path):
    """(format, width, height) of a JPEG, PNG or GIF; width and height are None for other formats."""
    try:
        with open(path, 'rb') as f:
            head = f.read(32)
            fmt = sniff(head)
            if fmt == 'png':
                w, h = struct.unpack('>II', head[16:24])
                return fmt, w, h
            if fmt == 'gif':
                w, h = struct.unpack('<HH', head[6:10])
                return fmt, w, h
            if fmt == 'jpeg':
                f.seek(2)
                while True:
                    b = f.read(1)
                    if not b:
                        break
                    if b != b'\xff':
                        continue
                    m = f.read(1)
                    while m == b'\xff':
                        m = f.read(1)
                    if not m:
                        break
                    c = m[0]
                    if c in (0x00, 0x01, 0xD8) or 0xD0 <= c <= 0xD7:
                        continue
                    if c in (0xD9, 0xDA):
                        break
                    seg = f.read(2)
                    if len(seg) < 2:
                        break
                    n = struct.unpack('>H', seg)[0]
                    if 0xC0 <= c <= 0xCF and c not in (0xC4, 0xC8, 0xCC):
                        d = f.read(5)
                        h, w = struct.unpack('>HH', d[1:5])
                        return fmt, w, h
                    f.seek(n - 2, 1)
            return fmt, None, None
    except (OSError, struct.error):
        return None, None, None


# --------------------------------------------------------------------------
# Resolving a sourceUrl to an image URL
# --------------------------------------------------------------------------

def flickr_id(url):
    kind, key, _ = classify(url or '')
    return key if kind == 'flickr' else None


def creator_and_title(credit):
    """Split a catalog `credit` into the Flickr creator name and, where the credit quotes it, the title.

      'Ken Lund (Flickr)', 'dangaken (Flickr, via Openverse)'   -> ('Ken Lund', ''), ('dangaken', '')
      'Chicago Man / Flickr ("Sheffield Rooftops")'              -> ('Chicago Man', 'Sheffield Rooftops')
      'Wally Gobetz (wallyg)'                                    -> ('wallyg', '')   the account name
      'Flickr user 7173677@N05'                                  -> ('', '')
    """
    c = (credit or '').strip()
    m = re.match(r'^(.*?)\s*/\s*Flickr\s*\(\s*"(.*)"\s*\)\s*$', c)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    c = re.sub(r'\s*\([^()]*\bFlickr\b[^()]*\)\s*$', '', c).strip()
    if re.match(r'^Flickr user\b', c, re.I):
        return '', ''
    m = re.match(r'^.+?\s+\(([^()\s]+)\)$', c)
    if m:
        return m.group(1), ''
    return c, ''


class Resolver:
    def __init__(self, net, args, cache_path, flickr_meta):
        self.net = net
        self.width = args.width
        self.original = args.original
        self.cache_path = cache_path
        self.flickr_meta = flickr_meta      # photo id -> {'title': str, 'creators': [str]}
        self.memo = {}                      # (kind, key, want tiff) -> result or FetchError
        self.openverse = {}                 # Flickr photo id -> the Openverse record found for it
        self.searched = {}                  # a search, as text -> {'when': epoch, 'pages': read, 'done': bool}
        self.searches = 0
        try:
            with open(cache_path, encoding='utf-8') as f:
                data = json.load(f)
            found, searched = data.get('found'), data.get('searched')
            if isinstance(found, dict):
                self.openverse = {k: v for k, v in found.items() if isinstance(v, dict) and v.get('url')}
            if isinstance(searched, dict):
                self.searched = {k: v for k, v in searched.items() if isinstance(v, dict)}
        except (OSError, ValueError, AttributeError):
            pass

    def resolve(self, kind, key, target_ext):
        """-> {'url', 'via', 'width', 'height', 'bytes', 'sha1', 'note'}; raises FetchError."""
        memo_key = (kind, key, target_ext in ('.tif', '.tiff'))
        if kind == 'flickr' and key in self.openverse:
            self.memo.pop(memo_key, None)   # a later search for another photo may have brought this one
        if memo_key in self.memo:
            got = self.memo[memo_key]
            if isinstance(got, FetchError):
                raise got
            return got
        try:
            got = getattr(self, 'r_' + kind)(key, target_ext)
        except FetchError as e:
            # Remember failures that will not change within a run; rate limits are judged per request.
            if e.group not in ('rate-limited', 'network or server error'):
                self.memo[memo_key] = e
            raise
        self.memo[memo_key] = got
        return got

    # -- Wikimedia Commons ---------------------------------------------------
    def r_commons(self, title, target_ext):
        query = {'action': 'query', 'format': 'json', 'formatversion': '2', 'redirects': '1',
                 'prop': 'imageinfo', 'iiprop': 'url|size|sha1|mime', 'titles': title}
        if not self.original:
            query['iiurlwidth'] = str(self.width)
        try:
            data = self.net.json('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(query))
        except FetchError as e:
            direct = None if self.original else self._commons_direct(title)
            if direct is None or e.group not in ('rate-limited', 'network or server error'):
                raise
            direct['via'] += ' (%s)' % e.group
            return direct
        if isinstance(data, dict) and data.get('error'):
            err = data['error']
            raise FetchError('Commons API error', '%s: %s' % (err.get('code'), err.get('info')))
        pages = ((data or {}).get('query') or {}).get('pages') or []
        if isinstance(pages, dict):
            pages = list(pages.values())
        page = pages[0] if pages else {}
        infos = page.get('imageinfo') or []
        if not infos:
            raise FetchError('not found at the source',
                             'Commons has no file "%s" (deleted or renamed since the catalog was written)' % title)
        ii = infos[0]
        full, w, h = ii.get('url'), ii.get('width'), ii.get('height')
        plain = ii.get('mime') in ('image/jpeg', 'image/png', 'image/gif')
        thumb = ii.get('thumburl')
        if not full:
            raise FetchError('unexpected answer', 'the Commons API gave no URL for "%s"' % title)
        whole = {'url': full, 'via': 'Commons API, original', 'width': w, 'height': h,
                 'bytes': ii.get('size'), 'sha1': ii.get('sha1'), 'note': ''}
        if self.original or not thumb or thumb == full or (plain and w and w <= self.width):
            if not self.original:
                whole['via'] += ' (it is no wider than --width %d)' % self.width
            return whole
        # The API picks the scaled copy's URL and size: since 2025 a standard width at or above the one
        # asked for (1920 for 1600), served from thumb.wikimedia.org. Where that host cannot be reached
        # the original, from upload.wikimedia.org, is the same picture and is taken instead.
        whole['via'] += ' %sx%s, %s (taken because the scaled copy could not be fetched)' \
            % (w, h, mb(ii.get('size')))
        return {'url': thumb, 'via': 'Commons API, scaled copy (original is %sx%s, %s)'
                % (w, h, mb(ii.get('size'))), 'width': ii.get('thumbwidth'), 'height': ii.get('thumbheight'),
                'bytes': None, 'sha1': None, 'note': '', 'fallback': whole}

    # Widths Commons serves scaled copies at (its standard sizes since 2025).
    COMMONS_WIDTHS = (250, 330, 500, 960, 1280, 1920, 3840)

    def _commons_direct(self, title):
        """The scaled copy's address worked out from the file's name alone, for when the API will not answer.

        A Commons file lives under the first one and two hex digits of the MD5 of its name (spaces as
        underscores). On 22 Dec 2026 the API answered 429 from a shared address for hours while
        thumb.wikimedia.org served these addresses at once. Only for JPEG, PNG and GIF: other types get a
        scaled copy under a different name. If the original is narrower than the width asked for the
        address does not exist and the download fails; --width with a smaller number then works.
        """
        name = title.split(':', 1)[1] if title.lower().startswith(('file:', 'image:')) else title
        name = name.strip().replace(' ', '_')
        if not name or os.path.splitext(name)[1].lower() not in ('.jpg', '.jpeg', '.png', '.gif'):
            return None
        name = name[0].upper() + name[1:]
        digest = hashlib.md5(name.encode('utf-8')).hexdigest()
        width = next((w for w in self.COMMONS_WIDTHS if w >= self.width), self.COMMONS_WIDTHS[-1])
        quoted = urllib.parse.quote(name, safe='')
        url = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/%s/%s/%s/%dpx-%s' % (
            digest[0], digest[:2], quoted, width, quoted)
        return {'url': url, 'via': 'scaled copy addressed from the file name, the Commons API not answering',
                'width': width, 'height': None, 'bytes': None, 'sha1': None, 'note': ''}

    # -- Library of Congress -------------------------------------------------
    def r_loc(self, item, target_ext):
        data = self.net.json('https://www.loc.gov/item/%s/?fo=json' % urllib.parse.quote(item))
        resources = data.get('resources') if isinstance(data, dict) else None
        files = []
        if resources and isinstance(resources[0], dict):
            for group in resources[0].get('files') or []:
                for f in group if isinstance(group, list) else [group]:
                    if isinstance(f, dict) and f.get('url'):
                        files.append(f)
        if not files:                       # older answers: only item.image_url, sizes in the fragment
            for u in ((data.get('item') or {}).get('image_url') or []) if isinstance(data, dict) else []:
                frag = urllib.parse.parse_qs(urllib.parse.urlsplit(u).fragment)
                ext = os.path.splitext(urllib.parse.urlsplit(u).path)[1].lower()
                files.append({'url': u.split('#')[0], 'mimetype': 'image/' + EXT_FORMAT.get(ext, 'unknown'),
                              'width': int((frag.get('w') or ['0'])[0] or 0),
                              'height': int((frag.get('h') or ['0'])[0] or 0), 'size': 0})
        if not files:
            raise FetchError('not found at the source', 'LoC item %s lists no image files' % item)

        def best(mime):
            c = [f for f in files if f.get('mimetype') == mime]
            return max(c, key=lambda f: (f.get('width') or 0, f.get('size') or 0)) if c else None
        tiff = best('image/tiff')
        notes = []
        if len(resources or []) > 1:
            notes.append('the item has %d images; this is the first' % len(resources))
        want_tiff = target_ext in ('.tif', '.tiff')
        pick = (tiff if want_tiff else None) or best('image/jpeg') or best('image/png') or best('image/gif')
        if pick is None:
            raise FetchError('no JPEG at the source',
                             'LoC item %s lists only a TIFF master (%s, %s) and the catalog file is not a .tif'
                             % (item, tiff.get('url') if tiff else '?', mb(tiff.get('size')) if tiff else '?'))
        if tiff and pick is not tiff:
            notes.append('largest JPEG the item lists; the TIFF master is %s (%s)'
                         % (tiff['url'], mb(tiff.get('size'))))
        return {'url': pick['url'], 'via': 'LoC item JSON', 'width': pick.get('width') or None,
                'height': pick.get('height') or None, 'bytes': pick.get('size') or None, 'sha1': None,
                'note': '; '.join(notes)}

    # -- Flickr, through Openverse -------------------------------------------
    def _harvest(self, data):
        """Keep every Flickr record of an Openverse answer. Returns how many were new."""
        new = 0
        for r in (data.get('results') or []) if isinstance(data, dict) else []:
            if not isinstance(r, dict):
                continue
            pid = flickr_id(r.get('foreign_landing_url'))
            url = r.get('url') or ''
            host = (urllib.parse.urlsplit(url).hostname or '').lower()
            if not pid or not host.endswith('staticflickr.com'):
                continue
            if pid not in self.openverse:
                new += 1
            self.openverse[pid] = {'url': url, 'width': r.get('width'), 'height': r.get('height'),
                                   'openverse': r.get('id'), 'title': r.get('title'), 'creator': r.get('creator'),
                                   'license': ' '.join(x for x in (r.get('license'), r.get('license_version')) if x)}
        return new

    def _save_cache(self):
        try:
            os.makedirs(os.path.dirname(self.cache_path), exist_ok=True)
            fd, tmp = tempfile.mkstemp(dir=os.path.dirname(self.cache_path), prefix='.fetch-', suffix='.part')
            with os.fdopen(fd, 'w', encoding='utf-8') as f:
                json.dump({'found': self.openverse, 'searched': self.searched}, f, indent=0, sort_keys=True)
            os.replace(tmp, self.cache_path)        # our own state file: the one file this script rewrites
        except OSError as e:
            log('    could not write %s: %s' % (self.cache_path, e))

    def r_flickr(self, pid, target_ext):
        def answer(hit, how):
            return {'url': hit['url'], 'via': how, 'width': hit.get('width'), 'height': hit.get('height'),
                    'bytes': None, 'sha1': None, 'note': ''}
        if pid in self.openverse:
            return answer(self.openverse[pid], 'Openverse record %s (kept from an earlier search)'
                          % self.openverse[pid].get('openverse'))
        meta = self.flickr_meta.get(pid) or {}
        title, creators = meta.get('title') or '', meta.get('creators') or []
        if not title and not creators:
            raise FetchError('no way to look it up',
                             'Flickr photo %s: the catalog records neither a title nor a creator name to search '
                             'Openverse with' % pid)
        # `title` and `creator` are fuzzy field searches (any word matches), so the creator filter does the
        # narrowing. Without a recorded title the creator's "Wrigley" photos are searched.
        query = {'source': 'flickr', 'page_size': '20', 'title': (title or 'Wrigley')[:200]}
        if creators:
            query['creator'] = creators[0]
        asked = 'title "%s"%s' % (query['title'], ', creator "%s"' % creators[0] if creators else '')
        # Searches are scarce, and one search serves every photo that shares it (all the untitled photos
        # of one creator). So the pages already read are remembered, in this run and in the cache file,
        # and no page is asked for twice within OPENVERSE_MISS_DAYS.
        state = self.searched.get(asked)
        if not isinstance(state, dict) or (state.get('when') or 0) < time.time() - OPENVERSE_MISS_DAYS * 86400:
            state = {'when': int(time.time()), 'pages': 0, 'done': False}
        while not state.get('done') and (state.get('pages') or 0) < OPENVERSE_PAGES:
            page = (state.get('pages') or 0) + 1
            query['page'] = str(page)
            data = self.net.json('https://api.openverse.org/v1/images/?' + urllib.parse.urlencode(query))
            self.searches += 1
            if not isinstance(data, dict):
                raise FetchError('unexpected answer', 'Openverse did not answer with a result list')
            results = data.get('results') or []
            self._harvest(data)
            state = {'when': int(time.time()), 'pages': page,
                     'done': not results or page >= int(data.get('page_count') or 1) or page >= OPENVERSE_PAGES}
            self.searched[asked] = state
            self._save_cache()
            if pid in self.openverse:
                return answer(self.openverse[pid], 'Openverse search (%s), record %s'
                              % (asked, self.openverse[pid].get('openverse')))
        raise FetchError('not found in Openverse',
                         'Flickr photo %s was not in the %d page(s) of results read on %s for %s%s; that search is '
                         'not repeated for %d days (remove it from "searched" in %s to retry sooner)'
                         % (pid, state.get('pages') or 0,
                            time.strftime('%Y-%m-%d', time.gmtime(state.get('when') or 0)), asked,
                            '' if title else ' (no title is recorded for this photo)',
                            OPENVERSE_MISS_DAYS, os.path.basename(self.cache_path)))

    # -- archive.org ---------------------------------------------------------
    def r_archive(self, item, target_ext):
        data = self.net.json('https://archive.org/metadata/%s' % urllib.parse.quote(item))
        meta = data.get('metadata') if isinstance(data, dict) else None
        if not meta:
            raise FetchError('not found at the source', 'archive.org has no item "%s"' % item)
        kind = meta.get('mediatype') or 'unknown'
        # Original image files, leaving out the item's own thumbnail (__ia_thumb.jpg, format "Item Tile"),
        # which every item has: a scanned book would otherwise look like a one-photo item.
        images = [f for f in data.get('files') or [] if isinstance(f, dict) and f.get('source') == 'original'
                  and str(f.get('name', '')).lower().endswith(IMAGE_EXT)
                  and not str(f.get('name', '')).startswith('__ia_thumb') and f.get('format') != 'Item Tile']
        if kind == 'image' and len(images) == 1:
            f = images[0]
            size = int(f['size']) if str(f.get('size', '')).isdigit() else None
            return {'url': 'https://archive.org/download/%s/%s' % (urllib.parse.quote(item),
                                                                    urllib.parse.quote(f['name'])),
                    'via': 'archive.org item metadata (its one original image)', 'width': None, 'height': None,
                    'bytes': size, 'sha1': f.get('sha1'), 'note': ''}
        pages = meta.get('imagecount')
        what = 'a scan of %s pages' % pages if pages else '%d original image files' % len(images)
        raise FetchError('source is a whole book or issue',
                         'archive.org item "%s" (mediatype %s, %s): the record does not say which page or image'
                         % (item, kind, what))

    # -- a direct image URL --------------------------------------------------
    def r_direct(self, url, target_ext):
        return {'url': url, 'via': 'direct URL', 'width': None, 'height': None, 'bytes': None, 'sha1': None,
                'note': ''}


def mb(size):
    try:
        return '%.1f MB' % (int(size) / 2.0 ** 20)
    except (TypeError, ValueError):
        return 'size unknown'


# --------------------------------------------------------------------------
# Saving
# --------------------------------------------------------------------------

def publish(tmp, dest):
    """Give the finished temporary file its name, never replacing a file that is there."""
    try:
        os.link(tmp, dest)                  # fails if dest exists
        os.unlink(tmp)
    except FileExistsError:
        os.unlink(tmp)
        raise FetchError('appeared meanwhile', 'the file was created by something else during the download; kept')
    except OSError:                         # no hard links here: exclusive create, then copy
        try:
            with open(dest, 'xb') as out, open(tmp, 'rb') as src:
                shutil.copyfileobj(src, out)
        except FileExistsError:
            raise FetchError('appeared meanwhile', 'the file was created by something else during the download; kept')
        finally:
            os.unlink(tmp)


def save(net, source, dest, copies):
    """Download source['url'] to dest (or copy a file this run already saved from the same URL)."""
    size = source.get('bytes')
    if isinstance(size, int) and size > net.max_bytes:
        raise FetchError('too large', '%s is %s (limit --max-mb %.0f)'
                         % (source['url'], mb(size), net.max_bytes / 2.0 ** 20))
    folder = os.path.dirname(dest)
    os.makedirs(folder, exist_ok=True)
    fd, tmp = tempfile.mkstemp(dir=folder, prefix='.fetch-', suffix='.part')
    os.close(fd)
    try:
        twin = copies.get(source['url'])
        if twin and os.path.isfile(twin):
            shutil.copyfile(twin, tmp)
            with open(tmp, 'rb') as f:
                digest = hashlib.sha1(f.read()).hexdigest()
            info = {'bytes': os.path.getsize(tmp), 'sha1': digest, 'type': '', 'copied': True}
        else:
            _, info = net.fetch(source['url'], sink=tmp)
        fmt, w, h = image_info(tmp)
        if fmt is None:
            with open(tmp, 'rb') as f:
                head = f.read(12)
            raise FetchError('source is not an image',
                             '%s answered with Content-Type %s (first bytes %r)'
                             % (source['url'], info.get('type') or 'not given', head))
        if source.get('sha1') and info['sha1'] != source['sha1']:
            raise FetchError('checksum mismatch', 'SHA-1 %s, but the source lists %s' % (info['sha1'], source['sha1']))
        publish(tmp, dest)
        tmp = None
        copies.setdefault(source['url'], dest)
        info.update(format=fmt, width=w, height=h)
        return info
    finally:
        if tmp and os.path.exists(tmp):
            os.unlink(tmp)


# --------------------------------------------------------------------------
# Main
# --------------------------------------------------------------------------

def parse_args(argv):
    p = argparse.ArgumentParser(
        prog='fetch_photos.py',
        usage='python3 -I research/tools/fetch_photos.py [--dry-run | --resolve] [--only PATTERN]... [--limit N] '
              '[--out DIR] [--delay SECONDS] [--width PX] [--original] [--max-wait SECONDS] [--retries N] '
              '[--max-mb MB] [--root DIR] [--verbose]',
        description='Download the evidence photos that research/catalog/*.json and research/matches/*.json name '
                    'and that are missing under research/img/. Existing files are never overwritten.')
    p.add_argument('--dry-run', '--list', dest='dry_run', action='store_true',
                   help='no network request at all and nothing written: read the catalogs, say which files are '
                        'present or missing and how each missing one would be resolved (--list is the same)')
    p.add_argument('--resolve', action='store_true',
                   help='ask the source APIs for the image URL of every missing file and report; download no '
                        'photo (this does use the network, and keeps Openverse answers in the lookup cache)')
    p.add_argument('--only', metavar='PATTERN', action='append',
                   help='only files whose path matches: a substring, or a glob if it has * ? or [ (matched against '
                        'research/img/<path>, the catalog\'s own spelling and the bare file name); may be repeated')
    p.add_argument('--limit', type=int, metavar='N', help='try at most N missing files')
    p.add_argument('--out', metavar='DIR', help='folder to fill (default: research/img of the repository)')
    p.add_argument('--delay', type=float, default=1.0, metavar='SECONDS',
                   help='pause between requests (default 1.0)')
    p.add_argument('--width', type=int, default=1600, metavar='PX',
                   help='width of the scaled copy asked of Wikimedia Commons (default 1600, as the surveys used)')
    p.add_argument('--original', action='store_true',
                   help='Commons: fetch the full-size original, SHA-1 checked, instead of a scaled copy (large)')
    p.add_argument('--max-wait', type=float, default=120.0, metavar='SECONDS',
                   help='longest single wait a server may ask for before its host is left alone (default 120)')
    p.add_argument('--retries', type=int, default=3, metavar='N',
                   help='retries after HTTP 429/5xx or a network error (default 3)')
    p.add_argument('--max-mb', type=float, default=200.0, metavar='MB', help='refuse larger downloads (default 200)')
    p.add_argument('--root', metavar='DIR', help='repository root (default: two folders above this script)')
    p.add_argument('--verbose', '-v', action='store_true', help='also list the files that are already present')
    args = p.parse_args(argv)
    if args.dry_run and args.resolve:
        p.error('--dry-run and --resolve are different modes: pick one')
    if args.limit is not None and args.limit < 0:
        p.error('--limit must be 0 or more')
    if args.width < 1:
        p.error('--width must be positive')
    return args


def matches(patterns, target):
    names = ['research/img/' + target.rel, target.rel, posixpath.basename(target.rel)] + \
        [r.name for r in target.refs]
    for pattern in patterns:
        if any(ch in pattern for ch in '*?['):
            if any(fnmatch.fnmatchcase(n, pattern) for n in names):
                return True
        elif any(pattern in n for n in names):
            return True
    return False


def flickr_metadata(targets, outside):
    """Title and creator names recorded anywhere in the catalogs for each Flickr photo id."""
    meta = {}
    refs = [r for t in targets for r in t.refs] + [r for rs in outside.values() for r in rs]
    for r in refs:
        if r.kind != 'flickr':
            continue
        m = meta.setdefault(r.key, {'title': '', 'creators': []})
        creator, quoted = creator_and_title(r.credit)
        title = r.title.strip() or quoted
        if title and not m['title']:
            m['title'] = title
        if creator and creator not in m['creators']:
            m['creators'].append(creator)
    return meta


def run(args, root, out):
    inputs, targets, outside, unplaced = load(root)
    meta = flickr_metadata(targets, outside)
    chosen = [t for t in targets if not args.only or matches(args.only, t)]

    net = Net(delay=args.delay, retries=args.retries, max_wait=args.max_wait, max_bytes=int(args.max_mb * 2 ** 20))
    resolver = Resolver(net, args, os.path.join(out, 'fetch_photos.openverse.json'), meta)
    copies, tried, interrupted = {}, 0, False
    served = {}                         # kind -> the hosts its image files have come from in this run
    log_path = os.path.join(out, 'fetch_photos.log.jsonl')

    try:
        for t in chosen:
            dest = os.path.join(out, *t.rel.split('/'))
            sources = t.sources()
            t.kind = sources[0][0] if sources else ('page' if any(r.kind == 'page' for r in t.refs) else 'none')
            if os.path.lexists(dest):
                t.status = 'present'
                if os.path.isfile(dest) and os.path.getsize(dest) == 0:
                    t.detail = 'exists but is empty (0 bytes); not replaced'
                continue
            if not sources:
                t.status = 'nourl'
                pages = [r.why for r in t.refs if r.kind == 'page']
                if pages:
                    t.group, t.detail = 'sourceUrl is a page, not a photo', pages[0]
                else:
                    texts = [r.why for r in t.refs if r.source.strip()]
                    t.group = 'no usable sourceUrl'
                    t.detail = 'sourceUrl says: %s' % texts[0] if texts else \
                        'the record has no sourceUrl (%s)' % ', '.join(sorted({r.catalog for r in t.refs}))
                continue
            if args.dry_run:
                t.status = 'planned'
                continue
            if args.limit is not None and tried >= args.limit:
                t.status = 'limit'
                continue
            tried += 1
            log('[%d] %s' % (tried, t.rel))
            errors = []
            for kind, key, raw in sources:
                try:
                    # Commons, LoC and Flickr files each come from one or two fixed hosts. Once all of
                    # them are refused or resting, asking the API about one more file is a wasted request.
                    hosts = served.get(kind) or set()
                    down = [net.unavailable(h) for h in sorted(hosts)]
                    if hosts and all(down):
                        group = 'rate-limited' if any(h in net.resting for h in hosts) else \
                            'host not reachable from here'
                        raise FetchError(group, '; '.join(sorted(set(down))))
                    src = resolver.resolve(kind, key, os.path.splitext(t.rel)[1].lower())
                    t.kind = kind
                    spare = src.get('fallback')
                    if kind in ('commons', 'loc', 'flickr') and not args.resolve:
                        served.setdefault(kind, set()).update(host_of(o['url']) for o in (src, spare) if o)
                    if spare and host_of(src['url']) in net.blocked:
                        src, spare = spare, None        # that host is already known to be out of reach
                    t.info = dict(src, source=raw)
                    if args.resolve:
                        t.status = 'would'
                        log('    would fetch %s' % src['url'])
                        break
                    try:
                        got = save(net, src, dest, copies)
                    except FetchError as e:
                        # The scaled copy's host is out of reach, or no longer has that size: the original
                        # is the same picture. A rate limit is not a reason to go and load another host.
                        if not spare or not (e.group == 'host not reachable from here'
                                             or re.match(r'^HTTP 4\d\d$', e.group)):
                            raise
                        log('    %s; taking the original instead' % e)
                        src = spare
                        t.info = dict(src, source=raw)
                        got = save(net, src, dest, copies)
                    t.info.update(got)
                    t.status = 'downloaded'
                    log('    saved %s, %s bytes%s' % (dims(got), got['bytes'], ' (copied from the same source)'
                                                      if got.get('copied') else ''))
                    record = {'file': t.rel, 'sourceUrl': raw, 'imageUrl': src['url'], 'how': src['via'],
                              'bytes': got['bytes'], 'sha1': got['sha1'], 'format': got['format'],
                              'width': got['width'], 'height': got['height'],
                              'fetched': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())}
                    try:
                        with open(log_path, 'a', encoding='utf-8') as f:
                            f.write(json.dumps(record, sort_keys=True) + '\n')
                    except OSError as e:
                        log('    could not write %s: %s' % (log_path, e))
                    break
                except FetchError as e:
                    errors.append(e)
                    log('    %s' % e)
                except OSError as e:               # disk full, permissions
                    errors.append(FetchError('could not save', '%s: %s' % (type(e).__name__, e)))
                    log('    %s' % errors[-1])
            if not t.status:
                t.status = 'failed'
                t.group = errors[0].group
                t.detail = '; then '.join(e.detail or e.group for e in errors)
    except KeyboardInterrupt:
        interrupted = True
        log('interrupted: reporting what was done')
    for t in chosen:
        if not t.status:
            t.status = 'limit'
    report(args, root, out, inputs, targets, chosen, outside, unplaced, net, resolver, interrupted)
    return 130 if interrupted else 0


def host_of(url):
    return (urllib.parse.urlsplit(url).hostname or '').lower()


def dims(info):
    if info.get('width') and info.get('height'):
        return '%sx%s %s' % (info['width'], info['height'], info.get('format') or '')
    return info.get('format') or 'image'


def report(args, root, out, inputs, targets, chosen, outside, unplaced, net, resolver, interrupted):
    P = print
    mode = 'dry run (no network request, nothing written)' if args.dry_run else \
        'resolve only (image URLs asked of the sources, no photo downloaded)' if args.resolve else 'download'
    P('fetch_photos report')
    P('===================')
    P('mode: %s%s' % (mode, '   INTERRUPTED: the report is partial' if interrupted else ''))
    P('folder: %s   (file names below are relative to it)' % out)
    P('')
    P('Catalogs read')
    for e in inputs:
        if e['error']:
            P('  %-38s skipped: %s' % (e['catalog'], e['error']))
            continue
        line = '  %-38s %4d records' % (e['catalog'], e['records'])
        if e['skipped']:
            line += '   (+ %s)' % '; '.join('%d entries skipped: %s' % (n, why) for why, n in e['skipped'].items())
        P(line)
    n_refs = sum(len(t.refs) for t in targets)
    P('  records that name a file under research/img: %d, naming %d different files' % (n_refs, len(targets)))
    if outside:
        present = sum(1 for p in outside if os.path.isfile(os.path.join(root, *p.split('/'))))
        P('  records that name a file outside research/img (kept in git, never fetched): %d, naming %d files '
          '(%d present, %d missing)' % (sum(len(v) for v in outside.values()), len(outside), present,
                                        len(outside) - present))
        for p in sorted(outside):
            if not os.path.isfile(os.path.join(root, *p.split('/'))):
                P('      missing: %s   (named in %s)' % (p, ', '.join(sorted({r.catalog for r in outside[p]}))))
    P('  records whose file could not be placed: %d' % len(unplaced))
    for ref, why in unplaced:
        P('      %s in %s: %s' % (ref.name, ref.catalog, why))
    if args.only:
        P('  --only %s: %d of %d files selected' % (' | '.join(args.only), len(chosen), len(targets)))
    P('')

    def count(status):
        return sum(1 for t in chosen if t.status == status)
    P('Files: %d' % len(chosen))
    P('  already present      %5d' % count('present'))
    if args.dry_run:
        P('  missing, resolvable  %5d   (a sourceUrl with a resolver; nothing was asked of the network)'
          % count('planned'))
    elif args.resolve:
        P('  would download       %5d' % count('would'))
    else:
        P('  downloaded           %5d' % count('downloaded'))
    if not args.dry_run:
        P('  failed               %5d' % count('failed'))
    P('  no usable sourceUrl  %5d' % count('nourl'))
    if count('limit'):
        P('  not tried            %5d   (%s)' % (count('limit'), 'interrupted' if interrupted else '--limit %s'
                                                 % args.limit))
    P('')

    P('By kind of source (files; a file counts under its first usable sourceUrl)')
    done = 'would get' if args.resolve else 'got'
    P('  %-30s %6s %8s %8s %8s %8s' % ('', 'files', 'present', 'missing', done, 'failed'))
    for kind in KINDS:
        ts = [t for t in chosen if t.kind == kind]
        if not ts:
            continue
        P('  %-30s %6d %8d %8d %8d %8d' % (
            KIND_LABEL[kind], len(ts), sum(1 for t in ts if t.status == 'present'),
            sum(1 for t in ts if t.status != 'present'),
            sum(1 for t in ts if t.status in ('downloaded', 'would')),
            sum(1 for t in ts if t.status in ('failed', 'nourl'))))
    P('')

    got = [t for t in chosen if t.status in ('downloaded', 'would')]
    if got:
        P('%s (%d)' % ('Would download' if args.resolve else 'Downloaded', len(got)))
        for t in got:
            i = t.info
            size = dims(i) if t.status == 'downloaded' else \
                ('%sx%s' % (i['width'], i['height']) if i.get('width') and i.get('height') else 'size not listed')
            P('  %s' % t.rel)
            P('      %s  <-  %s' % (size, i['url']))
            P('      %s%s' % (i['via'], '; ' + i['note'] if i.get('note') else ''))
            if t.status == 'would' and i.get('fallback'):
                P('      (if that host cannot be reached: the original, %s, from %s)'
                  % (mb(i['fallback'].get('bytes')), urllib.parse.urlsplit(i['fallback']['url']).hostname))
            if t.status == 'downloaded' and i.get('format') and \
                    EXT_FORMAT.get(os.path.splitext(t.rel)[1].lower()) not in (None, i['format']):
                P('      NOTE: the content is %s but the name ends in %s' % (i['format'],
                                                                             os.path.splitext(t.rel)[1]))
        P('')

    # Files that share one source cannot all be the unmodified source picture.
    by_source = {}
    for t in got:
        by_source.setdefault(t.info['url'], []).append(t)
    shared = [ts for ts in by_source.values() if len(ts) > 1]
    if shared:
        P('Same picture under several names (%d files from %d sources)' % (sum(len(s) for s in shared), len(shared)))
        P('  The catalogs name these files for one sourceUrl. Each gets the whole source picture; where the')
        P('  author\'s file was a hand-made crop or enlargement, that crop is NOT recreated.')
        for ts in shared:
            P('  %s' % ts[0].info['url'])
            for t in ts:
                P('      %s' % t.rel)
        P('')

    if args.dry_run:
        planned = [t for t in chosen if t.status == 'planned']
        if planned:
            P('Missing files that a run would try (%d)' % len(planned))
            for t in planned:
                P('  %-12s %s   <-  %s' % (t.kind, t.rel, t.sources()[0][2]))
            P('')

    bad = [t for t in chosen if t.status in ('failed', 'nourl')]
    if bad:
        P('Not fetched, by reason (%d)' % len(bad))
        groups = {}
        for t in bad:
            groups.setdefault(t.group, []).append(t)
        for group in sorted(groups, key=lambda g: (-len(groups[g]), g)):
            P('  %s: %d' % (group, len(groups[group])))
            details = {}
            for t in groups[group]:
                details.setdefault(t.detail, []).append(t)
            for detail, ts in details.items():
                P('      [%s]' % detail)
                for t in ts:
                    P('        %s' % t.rel)
        P('')

    skipped = [t for t in chosen if t.status == 'limit']
    if skipped:
        P('Not tried (%d)' % len(skipped))
        for t in skipped[:40]:
            P('  %s' % t.rel)
        if len(skipped) > 40:
            P('  ... and %d more' % (len(skipped) - 40))
        P('')

    odd = [t for t in chosen if t.status == 'present' and t.detail]
    if odd:
        P('Present but suspect (%d)' % len(odd))
        for t in odd:
            P('  %s: %s' % (t.rel, t.detail))
        P('')
    if args.verbose:
        P('Already present (%d)' % count('present'))
        for t in chosen:
            if t.status == 'present':
                P('  %s' % t.rel)
        P('')

    P('Network')
    if net.total():
        P('  requests sent: %d (%s)%s' % (net.total(), ', '.join('%s %d' % kv for kv in sorted(net.count.items())),
                                         ', plus %d redirects followed' % net.redirects.hops
                                         if net.redirects.hops else ''))
    else:
        P('  requests sent: 0')
    if resolver.searches:
        P('  Openverse searches answered: %d (anonymous use is limited to a few a day; answers are kept in %s)'
          % (resolver.searches, resolver.cache_path))
    for host, why in sorted(net.blocked.items()):
        P('  not reachable from here: %s' % why)
    for host, (until, why) in sorted(net.resting.items()):
        P('  left alone after rate limiting: %s' % why)
    if 'api.openverse.org' in net.resting:
        P('  Openverse\'s anonymous search allowance is used up for now. Flickr files it has already answered for')
        P('  still download; run again after the wait it named for the others.')
    if any(until != float('inf') for until, _ in net.resting.values()):
        P('  A host that asked for a wait longer than --max-wait (%s) was not asked again; a larger --max-wait'
          % span(args.max_wait))
        P('  makes the run sit such a wait out instead.')
    if net.blocked:
        P('  A refused host needs allowing in this machine\'s network settings, or a run from a machine that')
        P('  reaches it.')
    if net.blocked or net.resting:
        P('  Files that failed for these reasons are fetched by a later run: nothing needs undoing.')


def main(argv=None):
    args = parse_args(argv)
    for stream in (sys.stdout, sys.stderr):         # odd characters in a title must not stop the report
        if hasattr(stream, 'reconfigure'):
            stream.reconfigure(errors='backslashreplace')
    here = os.path.dirname(os.path.abspath(__file__))
    root = os.path.abspath(args.root) if args.root else os.path.abspath(os.path.join(here, '..', '..'))
    out = os.path.abspath(args.out) if args.out else os.path.join(root, 'research', 'img')

    def stop(signum, frame):                        # `kill` ends the run as Ctrl-C does: the half-written
        raise KeyboardInterrupt                     # temporary file is removed and the report is printed
    try:
        signal.signal(signal.SIGTERM, stop)
    except (ValueError, OSError, AttributeError):   # not the main thread, or no such signal here
        pass
    return run(args, root, out)


if __name__ == '__main__':
    sys.exit(main())
