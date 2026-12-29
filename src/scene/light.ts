import * as THREE from 'three';

// How light reaches every surface, as changes to three.js's own shader chunks, so that no material has to know about it.
// Imported before anything is drawn (engine.ts). Four parts:
//  1. HDR: the scene is drawn as linear light and tone-mapped once at the end (post.ts). Shaders that were matched to
//     photographs as screen colours (sky, far city, land) turn them back into light with `toScene`.
//  2. Sky light: each year carries a small volume that says how much of the sky every point can see (skyvis.ts). The sky's
//     light and its reflections are cut by it, so it is dim under the decks and in the concourse and open on the field. The
//     sunlit ground lights what faces it, as far as the place is open and the sun is on the ground there.
//  3. Sun shadows: a second, finer shadow map round the camera, blended into the one that covers the park.
//     The floodlights, which have no shadow map, stop at the park's walls.
//  4. Haze brightens toward the sun.
// Written against three r187 (the version in package-lock.json): `must` stops the build of the page if a chunk has changed.

/** Whether the graphics card can draw into a half-float buffer. Without it everything falls back to drawing screen colours. */
export const HDR = (() => {
  if (typeof document === 'undefined') return false;
  try {
    const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false;
    const ok = !!(g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float'));
    g.getExtension('WEBGL_lose_context')?.loseContext(); return ok;
  } catch { return false; }
})();

/** The renderer's exposure, for `toScene` (engine.ts setTime). */
export const EXPOSURE = { value: 0.62 };

/** GLSL: a screen colour (as painted before HDR) to the light that tone-maps to it: sRGB decoded, then three's ACES curve
 *  run backwards. Needs the uniform `sceneExposure` (EXPOSURE). */
export const TO_SCENE = /* glsl */`
  uniform float sceneExposure;
  vec3 toScene(vec3 s) {
    ${HDR ? /* glsl */`
    s = clamp(s, 0.0, 0.985);
    vec3 c = mix(s / 12.92, pow((s + 0.055) / 1.055, vec3(2.4)), step(0.04045, s));
    const mat3 OI = mat3(vec3(0.64304, 0.05927, 0.00596), vec3(0.31119, 0.93144, 0.06393), vec3(0.04578, 0.00929, 0.93011));
    const mat3 II = mat3(vec3(1.76474, -0.14703, -0.03634), vec3(-0.67578, 1.16025, -0.16244), vec3(-0.08896, -0.01322, 1.19877));
    vec3 y = clamp(OI * c, 0.0, 0.985);
    vec3 A = 1.0 - 0.983729 * y, B = 0.0245786 - 0.432951 * y, C = -0.000090537 - 0.238081 * y;
    vec3 v = (-B + sqrt(max(B * B - 4.0 * A * C, 0.0))) / (2.0 * A);
    return max(II * v, 0.0) * 0.6 / sceneExposure;` : 'return s;'}
  }`;

const chunk = THREE.ShaderChunk as unknown as Record<string, string>;
function must(name: string, from: string, to: string) {
  if (!chunk[name].includes(from)) throw new Error('light.ts: three.js chunk changed: ' + name);
  chunk[name] = chunk[name].replace(from, () => to);
}

// How far outside the park's walls a point lies, feet (three.js frame: u, height, -v): Sheffield, Waveland (park.ts
// streetLines) and the backs of the stands. Straight lines, near enough for light.
chunk.lights_pars_begin = /* glsl */`
float pastWalls( vec3 p ) {
	return max( max( p.x + 0.084 * p.z - 388.0, - p.z + 0.084 * p.x - 390.0 ), max( max( p.z - 224.0, - p.x - 222.0 ), ( p.z - p.x ) * 0.7071 - 226.0 ) );
}
` + chunk.lights_pars_begin;

// ---- 2. sky light -------------------------------------------------------------------------------------------------
// The volume rides in the slot three.js keeps for light-probe grids, which reaches every lit material (skyvis.ts makes an
// object that looks like one). Texture: r = the share of the sky's half-sphere a point sees, gba = the mean direction of
// what it sees, times that share, packed into 0..1. For a surface facing n the share of an even sky's light that arrives is
// 0.5 r + dot(gba, n): exact in the open, where it is 0.5 + 0.5 n.y.
// probesResolution = (normal offset ft, strength 0..1, light left where no sky is seen).
// A second one behind it holds the light of the lamps (lampvol.ts).
chunk.lightprobes_pars_fragment = /* glsl */`
#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
vec4 skySeen( vec3 wp, vec3 wn ) {
  vec3 q = ( wp + wn * probesResolution[ 0 ].x - probesMin[ 0 ] ) / ( probesMax[ 0 ] - probesMin[ 0 ] );
  vec4 t = textureLod( probesSH[ 0 ], clamp( q.xzy, 0.0, 1.0 ), 0.0 );
  t.yzw = t.yzw * 2.0 - 1.0;
  vec2 e = smoothstep( vec2( 0.0 ), vec2( 0.05 ), q.xz ) * smoothstep( vec2( 0.0 ), vec2( 0.05 ), 1.0 - q.xz );
  float k = e.x * e.y * ( 1.0 - smoothstep( 0.9, 1.0, q.y ) ) * probesResolution[ 0 ].y;
  return mix( vec4( 1.0, 0.0, 0.5, 0.0 ), t, k );
}
/** Share of the light from round about that reaches a surface facing n (or a reflection going n). */
float skyShare( vec4 s, vec3 n ) {
  float open = 0.5 + 0.5 * n.y, sky = clamp( 0.5 * s.x + dot( s.yzw, n ), 0.0, 1.0 );
  float near = smoothstep( 0.0, 0.55, s.x ), low = probesResolution[ 0 ].z;
  // the sky it sees; the lit ground below, as far as the place is open; and what bounces about where neither is seen
  return min( sky + ( 1.0 - open ) * mix( low, 1.0, near ) + max( open - sky, 0.0 ) * mix( low, 0.30, near ), 1.0 );
}
#endif
`;
{
  const src = chunk.lights_fragment_begin, a = src.indexOf('#if NUM_LIGHT_PROBE_GRIDS > 0'), end = 'if ( probeGrid == UNROLLED_LOOP_INDEX )';
  const b = src.indexOf('#endif', src.indexOf(end)); if (a < 0 || b < 0) throw new Error('light.ts: three.js chunk changed: lights_fragment_begin');
  chunk.lights_fragment_begin = src.slice(0, a) + /* glsl */`
	float skyDiffuse = 1.0, skySpecular = 1.0;
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 skyWP = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 skyWN = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		vec4 skyS = skySeen( skyWP, skyWN );
		skyDiffuse = skyShare( skyS, skyWN );
		vec3 skyR = transformNormalByInverseViewMatrix( reflect( - geometryViewDir, geometryNormal ), viewMatrix );
		skySpecular = skyShare( skyS, normalize( mix( skyR, skyWN, 0.3 ) ) );
		skySpecular *= skySpecular;
		#if NUM_LIGHT_PROBE_GRIDS > 1
			// at night the streets have only their lamps: what is left of the sky's light, which keeps the shade under the decks
			// readable, is cut down out there, so that the lamps stand in pools (2024_back_drone_night.jpg)
			float street = smoothstep( -16.0, 2.0, pastWalls( skyWP ) ), nightOut = street * probesResolution[ 1 ].z;
			skyDiffuse *= 1.0 - 0.66 * nightOut; skySpecular *= 1.0 - 0.5 * nightOut;
		#endif
		irradiance *= skyDiffuse;
		#if NUM_DIR_LIGHTS > 0
		{ // what the sunlit ground throws back up: a wall in open shade gets about as much from the street in front of it as from
		  // the sky (pavement, turf and brick return a fifth of the light; bleacher-gate-2012.jpg: the shaded wall is plainly red)
			// The underside of a roof sees no sky but is lit by what lies below, so it asks how open it is 12 ft further down: in
			// first-base-grandstand-2012.jpg it is 13 to 34 of 255 beside sunlit turf of 155, and at first came out here at 3.
			float below = smoothstep( 0.0, 0.5, skyS.x ); if ( skyWN.y < -0.25 ) below = max( below, 0.8 * smoothstep( 0.0, 0.14, skySeen( skyWP - vec3( 0.0, 12.0, 0.0 ), skyWN ).x ) );
			float up = max( ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).y, 0.0 );
			#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
			// ... but only where the sun is on that ground. The ticket wall in 2018_plaza-office-banks-statue_42488187655.jpg stands over
			// paving in the park's own shade and is darker than the paving; lit as if by sunny ground it came out twice too bright.
			if ( below > 0.01 && abs( skyWN.y ) < 0.6 ) below *= 0.12 + 0.88 * sunnyGround( skyWP, skyWN );
			#endif
			irradiance += directionalLights[ 0 ].color * vec3( 0.21, 0.195, 0.165 ) * ( up * ( 0.5 - 0.5 * skyWN.y ) * below );
		}
		#endif
		#if NUM_LIGHT_PROBE_GRIDS > 1
		{ // lamps (lampvol.ts): out of doors where the sky is open, indoors where it is not; they hang overhead
			vec3 lq = ( skyWP + skyWN * 2.0 - probesMin[ 1 ] ) / ( probesMax[ 1 ] - probesMin[ 1 ] );
			vec4 lt = textureLod( probesSH[ 1 ], clamp( lq.xzy, 0.0, 1.0 ), 0.0 ) * step( abs( lq.x - 0.5 ), 0.5 ) * step( abs( lq.z - 0.5 ), 0.5 );
			float over = 0.64 + 0.36 * skyWN.y;
			#ifdef LEAFY
			// a crown shades itself: only the leaves turned to the lamp catch it, the lamp being where the volume grows brighter
			{ float e = 0.013; vec3 q0 = clamp( lq.xzy, 0.0, 1.0 ), one = vec3( 1.0 ); vec2 up2 = vec2( dot( textureLod( probesSH[ 1 ], q0 + vec3( e, 0.0, 0.0 ), 0.0 ).rgb - textureLod( probesSH[ 1 ], q0 - vec3( e, 0.0, 0.0 ), 0.0 ).rgb, one ), dot( textureLod( probesSH[ 1 ], q0 + vec3( 0.0, e, 0.0 ), 0.0 ).rgb - textureLod( probesSH[ 1 ], q0 - vec3( 0.0, e, 0.0 ), 0.0 ).rgb, one ) );
				vec3 to = normalize( vec3( up2.x, 0.10, up2.y ) + 1e-4 ); lt.rgb *= ( 0.10 + 0.90 * smoothstep( -0.25, 0.95, dot( skyWN, to ) ) ) * vec3( 0.62, 0.52, 0.50 ); }
			#endif
			irradiance += lt.rgb * ( ( 1.6 + 1.1 * nightOut ) * probesResolution[ 1 ].x * over * smoothstep( 0.02, 0.2, skyS.x ) * ( 1.0 - smoothstep( 0.85, 1.0, lq.y ) ) );
			#ifndef USE_LIGHTMAP
			irradiance += vec3( 1.0, 0.86, 0.68 ) * ( lt.a * 1.6 * probesResolution[ 1 ].y * over * ( 1.0 - smoothstep( 0.06, 0.26, skyS.x ) ) );
			#endif
		}
		#endif
	` + src.slice(b);
}
must('lights_fragment_maps', 'iblIrradiance += getIBLIrradiance( geometryNormal );', 'iblIrradiance += getIBLIrradiance( geometryNormal ) * skyDiffuse;');
must('lights_fragment_maps', 'radiance += iblRadiance;', 'radiance += iblRadiance * skySpecular;');
must('lights_fragment_maps', 'clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );', 'clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness ) * skySpecular;');

// ---- 3. sun shadows -----------------------------------------------------------------------------------------------
// Light 0 is the sun with the map of the whole park; light 1 is the same sun with a map of the ground near the camera and
// adds no light of its own. shadowIntensity 0 on light 1 means that its map is not being drawn.
{
  const src = chunk.lights_fragment_begin, a = src.indexOf('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'), b = src.indexOf('#if ( NUM_RECT_AREA_LIGHTS > 0 )');
  if (a < 0 || b < a) throw new Error('light.ts: three.js chunk changed: lights_fragment_begin (sun)');
  chunk.lights_fragment_begin = src.slice(0, a) + /* glsl */`
#ifndef SUN_EDGE
#define SUN_EDGE 0.0 // how far round from the sun a surface is still lit by it (hair: humans.ts), and so must look up its shadow
#endif
#if NUM_DIR_LIGHTS == 2 && defined( RE_Direct )
	{
		DirectionalLight sun = directionalLights[ 0 ];
		getDirectionalLightInfo( sun, directLight );
		#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS == 2
		if ( receiveShadow && dot( geometryNormal, sun.direction ) > SUN_EDGE ) {
			DirectionalLightShadow s0 = directionalLightShadows[ 0 ], s1 = directionalLightShadows[ 1 ];
			vec3 nc = vDirectionalShadowCoord[ 1 ].xyz / vDirectionalShadowCoord[ 1 ].w;
			vec2 ed = smoothstep( vec2( 0.0 ), vec2( 0.08 ), nc.xy ) * smoothstep( vec2( 0.0 ), vec2( 0.08 ), 1.0 - nc.xy );
			float nearK = s1.shadowIntensity * ed.x * ed.y * step( nc.z, 1.0 ) * step( 0.0, nc.z ), lit = 1.0;
			if ( nearK < 0.999 ) lit = getShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, s0.shadowIntensity, s0.shadowBias, s0.shadowRadius, vDirectionalShadowCoord[ 0 ] );
			if ( nearK > 0.001 ) lit = mix( lit, getShadow( directionalShadowMap[ 1 ], s1.shadowMapSize, 1.0, s1.shadowBias, s1.shadowRadius, vDirectionalShadowCoord[ 1 ] ), nearK );
			directLight.color *= lit;
		}
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
#elif ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
` + src.slice(a + '#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'.length);
}

// The floodlights throw no shadow map, so their light went through the stands and lit the houses across the street like day.
// It stops at the park's outline (park.ts streetLines and the backs of the stands): the streets are left to their own lamps,
// and a little spills over the wall onto the top floors and the roofs (night photographs research/img/p2/interior/
// 2004_night-lights_w2004.jpg, scoreboard/2024_back_drone_night.jpg; how much spills is a judgement by eye).
must('lights_fragment_begin', 'bool inSpotLightMap;', /* glsl */`bool inSpotLightMap;
	vec3 floodP = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
	float floodIn = 1.0 - smoothstep( 0.0, 36.0, pastWalls( floodP ) ) * ( 1.0 - mix( 0.015, 0.22, smoothstep( 24.0, 52.0, floodP.y ) ) );
	#ifdef LEAFY
		floodIn *= mix( 1.0, 0.4, smoothstep( -4.0, 10.0, pastWalls( floodP ) ) ); // a crown beside the wall shades itself
	#endif`);
// Nine lamps are always in the shader, so that nothing has to be compiled when they come on; by day, and out in the streets, they
// give nothing, and are passed over.
{
  const src = chunk.lights_fragment_begin, get = 'getSpotLightInfo( spotLight, geometryPosition, directLight );', a = src.indexOf(get), put = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );', b = src.indexOf(put, a) + put.length;
  if (a < 0 || b < a + get.length) throw new Error('light.ts: three.js chunk changed: lights_fragment_begin (spot)');
  chunk.lights_fragment_begin = src.slice(0, a) + 'if ( max( spotLight.color.r, spotLight.color.b ) * floodIn > 1e-4 ) { ' + get + ' directLight.color *= floodIn;' + src.slice(a + get.length, b) + ' }' + src.slice(b);
}

// three.js turns its five shadow samples from pixel to pixel; on a wall the sun only grazes that noise is drawn out into drips along the
// edge of every eave. Held still, the samples (each already filtered over four texels) give a smooth edge.
must('shadowmap_pars_fragment', 'float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;', 'float phi = 0.6;'); // the first of them: the sun's and the lamps' maps

// How much of the ground out in front of an upright surface the sun is on: five looks into the whole park's map, 4 to 40 ft out
// and downward, turned from pixel to pixel so that a shadow's edge out there comes back soft.
must('shadowmap_pars_fragment', '#if NUM_SPOT_LIGHT_SHADOWS > 0', /* glsl */`#if NUM_DIR_LIGHT_SHADOWS == 2 && defined( SHADOWMAP_TYPE_PCF )
	uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
	float sunnyGround( vec3 p, vec3 n ) {
		vec2 h = normalize( n.xz + 1e-5 ); float r = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ), s = 0.0;
		for ( int i = 0; i < 5; i ++ ) {
			float d = 4.0 + 36.0 * pow( ( float( i ) + r ) / 5.0, 1.4 ), a = ( fract( float( i ) * 0.618034 + r * 3.0 ) - 0.5 ) * 1.6 * d;
			vec3 q = vec3( p.x + h.x * d - h.y * a, max( p.y - d * 0.7, 1.0 ), p.z + h.y * d + h.x * a );
			vec4 c = directionalShadowMatrix[ 0 ] * vec4( q, 1.0 ); c.xyz /= c.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				c.z -= directionalLightShadows[ 0 ].shadowBias;
			#else
				c.z += directionalLightShadows[ 0 ].shadowBias;
			#endif
			s += c.x > 0.0 && c.x < 1.0 && c.y > 0.0 && c.y < 1.0 ? texture( directionalShadowMap[ 0 ], c.xyz ) : 1.0;
		}
		return s / 5.0;
	}
#endif

	#if NUM_SPOT_LIGHT_SHADOWS > 0`);

// ---- 4. haze ------------------------------------------------------------------------------------------------------
// The plain exponential of real haze (three squares the distance), warmer and brighter looking toward the sun.
must('fog_fragment', 'exp( - fogDensity * fogDensity * vFogDepth * vFogDepth )', 'exp( - fogDensity * vFogDepth )');
must('fog_fragment', 'gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', /* glsl */`
	vec3 hazeC = fogColor;
	#if defined( STANDARD ) && NUM_DIR_LIGHTS > 0
		float toSun = max( dot( - normalize( vViewPosition ), directionalLights[ 0 ].direction ), 0.0 );
		hazeC += directionalLights[ 0 ].color * ( 0.10 * pow( toSun, 4.0 ) + 0.28 * pow( toSun, 24.0 ) );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, hazeC, fogFactor );`);
