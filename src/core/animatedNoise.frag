// Noise library functions (copied from noise.glsl)
#define NUM_NOISE_OCTAVES 5

float hash(float p) {
    p = fract(p * 0.011);
    p *= p + 7.5;
    p *= p + p;
    return fract(p);
}

float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * 0.13);
    p3 += dot(p3, p3.yzx + 3.333);
    return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 x) {
    vec2 i = floor(x);
    vec2 f = fract(x);

    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));

    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}

float noise(vec3 x) {
    const vec3 step = vec3(110, 241, 171);

    vec3 i = floor(x);
    vec3 f = fract(x);

    float n = dot(i, step);

    vec3 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(mix( hash(n + dot(step, vec3(0, 0, 0))), hash(n + dot(step, vec3(1, 0, 0))), u.x),
    mix( hash(n + dot(step, vec3(0, 1, 0))), hash(n + dot(step, vec3(1, 1, 0))), u.x), u.y),
    mix(mix( hash(n + dot(step, vec3(0, 0, 1))), hash(n + dot(step, vec3(1, 0, 1))), u.x),
    mix( hash(n + dot(step, vec3(0, 1, 1))), hash(n + dot(step, vec3(1, 1, 1))), u.x), u.y), u.z);
}

float fbm(vec2 x) {
    float v = 0.0;
    float amp = 0.5;
    vec2 shift = vec2(100);
    for (int i = 0; i < NUM_NOISE_OCTAVES; ++i) {
        v += amp * noise(x);
        x = x * 2.0 + shift;
        amp *= 0.5;
    }
    return v;
}

float fbm(vec3 x) {
    float v = 0.0;
    float a = 0.5;
    vec3 shift = vec3(100);
    for (int i = 0; i < NUM_NOISE_OCTAVES; ++i) {
        v += a * noise(x);
        x = x * 2.0 + shift;
        a *= 0.5;
    }
    return v;
}

// Main shader uniforms
uniform float uTime;
uniform vec2 uGeometryScale; // Geometry dimensions instead of screen resolution

// Input from vertex shader
varying vec2 vUv;

void main() {
    // Use UV coordinates directly (0 to 1 range)
    vec2 uv = vUv;
    
    // Apply geometry-proportional scaling (the "Blender way")
    // Scale UV by geometry dimensions to maintain proper proportions
    uv.x *= uGeometryScale.x;
    uv.y *= uGeometryScale.y;
    
    // Center the coordinates around 0 (optional, for symmetrical patterns)
    uv = uv - uGeometryScale * 0.5;
    
    // Create animated noise
    float time = uTime * 0.5;
    vec2 noisePos = uv * 0.75 + vec2(time * 0.2, time * 0.1); // Reduced scale since we're using geometry coordinates
    
    // Layer multiple noise scales for complexity
    float noise1 = fbm(noisePos);
    float noise2 = fbm(noisePos * 2.0 + time) * 0.5;
    float noise3 = fbm(noisePos * 4.0 - time * 0.7) * 0.25;
    
    float totalNoise = noise1 + noise2 + noise3;
    
    // Create color based on noise
    vec3 color1 = vec3(0.2, 0.4, 0.8); // Blue
    vec3 color2 = vec3(0.8, 0.3, 0.2); // Red  
    vec3 color3 = vec3(0.2, 0.8, 0.4); // Green
    
    // Mix colors based on noise values
    vec3 finalColor = mix(color1, color2, smoothstep(-0.5, 0.5, totalNoise));
    finalColor = mix(finalColor, color3, smoothstep(0.2, 0.8, noise2));
    
    // Add some brightness variation
    float brightness = 0.5 + 0.5 * totalNoise;
    finalColor *= brightness;
    
    gl_FragColor = vec4(finalColor, 1.0);
}