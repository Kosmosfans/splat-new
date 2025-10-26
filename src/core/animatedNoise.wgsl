// Native WGSL Animated Noise Shader (Babylon.js compatible)
// This uses Babylon.js's uniform binding conventions

struct VertexInput {
    @location(0) position: vec3<f32>,
    @location(1) uv: vec2<f32>,
}

struct VertexOutput {
    @builtin(position) clip_position: vec4<f32>,
    @location(0) vUv: vec2<f32>,
}

// Babylon.js provides these uniforms automatically
@group(0) @binding(0) var<uniform> worldViewProjection: mat4x4<f32>;
@group(0) @binding(1) var<uniform> uTime: f32;
@group(0) @binding(2) var<uniform> uGeometryScale: vec2<f32>;

// Vertex shader
@vertex
fn main_vs(input: VertexInput) -> VertexOutput {
    var output: VertexOutput;
    output.clip_position = worldViewProjection * vec4<f32>(input.position, 1.0);
    output.vUv = input.uv;
    return output;
}

// WGSL noise functions
fn random(st: vec2<f32>) -> f32 {
    return fract(sin(dot(st, vec2<f32>(12.9898, 78.233))) * 43758.5453123);
}

fn noise(st: vec2<f32>) -> f32 {
    let i = floor(st);
    let f = fract(st);
    
    // Four corners in 2D of a tile
    let a = random(i);
    let b = random(i + vec2<f32>(1.0, 0.0));
    let c = random(i + vec2<f32>(0.0, 1.0));
    let d = random(i + vec2<f32>(1.0, 1.0));
    
    // Smooth interpolation
    let u = f * f * (3.0 - 2.0 * f);
    
    return mix(a, b, u.x) + 
           (c - a) * u.y * (1.0 - u.x) + 
           (d - b) * u.x * u.y;
}

fn fbm(st: vec2<f32>) -> f32 {
    var value = 0.0;
    var amplitude = 0.5;
    var frequency = 0.0;
    var st_var = st;
    
    // Loop through octaves
    for (var i = 0; i < 5; i++) {
        value += amplitude * noise(st_var);
        st_var *= 2.0;
        amplitude *= 0.5;
    }
    
    return value;
}

// Fragment shader
@fragment
fn main_fs(input: VertexOutput) -> @location(0) vec4<f32> {
    // Use geometry scale for proper aspect ratio
    let scaledUv = input.vUv * uGeometryScale;
    
    // Animate the noise with time
    let animatedUv = scaledUv + vec2<f32>(uTime * 0.1, uTime * 0.05);
    
    // Generate fractal noise
    let noiseValue = fbm(animatedUv * 3.0);
    
    // Create animated colors - make it more purple to distinguish from GLSL version
    let r = noiseValue * 0.5;
    let g = fbm(animatedUv * 2.0 + vec2<f32>(uTime * 0.2, 0.0)) * 0.3;
    let b = fbm(animatedUv * 1.5 + vec2<f32>(0.0, uTime * 0.15));
    
    let color = vec3<f32>(r, g, b);
    
    return vec4<f32>(color, 1.0);
}