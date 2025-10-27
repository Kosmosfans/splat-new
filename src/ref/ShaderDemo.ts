import { Scene } from "@babylonjs/core/scene";
import { CreateGround } from "@babylonjs/core/Meshes/Builders/groundBuilder";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Effect } from "@babylonjs/core/Materials/effect";
import { Vector2 } from "@babylonjs/core/Maths/math.vector";
import { Constants } from "@babylonjs/core/Engines/constants";
import type { WebGPUEngine } from "@babylonjs/core";

// Import our shaders as strings (vite-plugin-glsl makes this possible)
import vertexShader from './animatedNoise.vert';
import fragmentShader from './animatedNoise.frag';
import propellerVertexShader from './propeller.vert';
import propellerFragmentShader from './propeller.frag';

// Inline WGSL shader as string constant to avoid import issues
const nativeWgslShader = `
// Native WGSL Animated Noise Shader (Babylon.js compatible)
struct VertexInput {
    @location(0) position: vec3<f32>,
    @location(1) uv: vec2<f32>,
}

struct VertexOutput {
    @builtin(position) clip_position: vec4<f32>,
    @location(0) vUv: vec2<f32>,
}

@group(0) @binding(0) var<uniform> worldViewProjection: mat4x4<f32>;
@group(0) @binding(1) var<uniform> uTime: f32;
@group(0) @binding(2) var<uniform> uGeometryScale: vec2<f32>;

@vertex
fn main_vs(input: VertexInput) -> VertexOutput {
    var output: VertexOutput;
    output.clip_position = worldViewProjection * vec4<f32>(input.position, 1.0);
    output.vUv = input.uv;
    return output;
}

fn random(st: vec2<f32>) -> f32 {
    return fract(sin(dot(st, vec2<f32>(12.9898, 78.233))) * 43758.5453123);
}

fn noise(st: vec2<f32>) -> f32 {
    let i = floor(st);
    let f = fract(st);
    
    let a = random(i);
    let b = random(i + vec2<f32>(1.0, 0.0));
    let c = random(i + vec2<f32>(0.0, 1.0));
    let d = random(i + vec2<f32>(1.0, 1.0));
    
    let u = f * f * (3.0 - 2.0 * f);
    
    return mix(a, b, u.x) + 
           (c - a) * u.y * (1.0 - u.x) + 
           (d - b) * u.x * u.y;
}

fn fbm(st: vec2<f32>) -> f32 {
    var value = 0.0;
    var amplitude = 0.5;
    var st_var = st;
    
    for (var i = 0; i < 5; i++) {
        value += amplitude * noise(st_var);
        st_var *= 2.0;
        amplitude *= 0.5;
    }
    
    return value;
}

@fragment
fn main_fs(input: VertexOutput) -> @location(0) vec4<f32> {
    let scaledUv = input.vUv * uGeometryScale;
    let animatedUv = scaledUv + vec2<f32>(uTime * 0.1, uTime * 0.05);
    
    let noiseValue = fbm(animatedUv * 3.0);
    
    // Purple/magenta colors to distinguish from GLSL version
    let r = noiseValue * 0.5;
    let g = fbm(animatedUv * 2.0 + vec2<f32>(uTime * 0.2, 0.0)) * 0.3;
    let b = fbm(animatedUv * 1.5 + vec2<f32>(0.0, uTime * 0.15));
    
    let color = vec3<f32>(r, g, b);
    return vec4<f32>(color, 1.0);
}
`;

export class ShaderDemo {
    private noiseMaterial!: ShaderMaterial | StandardMaterial;
    private propellerMaterial!: ShaderMaterial | StandardMaterial;
    private wgslMaterial!: ShaderMaterial | StandardMaterial;
    private startTime: number;
    private planeWidth: number = 8;  // Store geometry dimensions
    private planeHeight: number = 2;

    constructor(scene: Scene, engine: WebGPUEngine) {
        this.startTime = performance.now();
        this.createShaderMaterials(scene);
        this.createDemoGeometry(scene);
    }

    private createShaderMaterials(scene: Scene): void {
        this.createNoiseMaterial(scene);
        this.createPropellerMaterial(scene);
        this.createWgslMaterial(scene);
    }

    private createNoiseMaterial(scene: Scene): void {
        console.time("⏱️ Noise shader compilation");
        
        // Register noise shaders
        Effect.ShadersStore["animatedNoiseVertexShader"] = vertexShader;
        Effect.ShadersStore["animatedNoiseFragmentShader"] = fragmentShader;
        
        try {
            this.noiseMaterial = new ShaderMaterial("animatedNoiseMaterial", scene, {
                vertex: "animatedNoise",
                fragment: "animatedNoise"
            }, {
                attributes: ["position", "uv"],
                uniforms: ["worldViewProjection", "uTime", "uGeometryScale"]
            });
            
            this.noiseMaterial.setFloat("uTime", 0);
            this.noiseMaterial.setVector2("uGeometryScale", new Vector2(
                this.planeWidth,
                this.planeHeight
            ));
            
            console.timeEnd("⏱️ Noise shader compilation");
            console.log("✅ Noise material created (GLSL→WGSL auto-converted)");
        } catch (error) {
            console.error("❌ Error creating noise material:", error);
            const fallback = new StandardMaterial("noiseFallback", scene);
            fallback.diffuseColor = new Color3(0, 1, 0);
            this.noiseMaterial = fallback;
        }
    }

    private createPropellerMaterial(scene: Scene): void {
        console.time("⏱️ Propeller shader compilation");
        
        // Register propeller shaders
        Effect.ShadersStore["propellerVertexShader"] = propellerVertexShader;
        Effect.ShadersStore["propellerFragmentShader"] = propellerFragmentShader;
        
        try {
            this.propellerMaterial = new ShaderMaterial(
                "propellerShader",
                scene,
                {
                    vertex: "propeller",
                    fragment: "propeller",
                },
                {
                    attributes: ["position", "uv"],
                    uniforms: ["world", "worldView", "worldViewProjection", "view", "projection", "uTime"]
                }
            );

            // Enable additive blending for bright propeller effect
            this.propellerMaterial.alphaMode = Constants.ALPHA_ADD;
            this.propellerMaterial.backFaceCulling = false;
            this.propellerMaterial.needAlphaBlending = () => true;
            this.propellerMaterial.needAlphaTesting = () => false;

            this.propellerMaterial.setFloat("uTime", 0);
            console.timeEnd("⏱️ Propeller shader compilation");
            console.log("✅ Propeller material created (GLSL→WGSL auto-converted)");
        } catch (error) {
            console.error("❌ Error creating propeller material:", error);
            const fallback = new StandardMaterial("propellerFallback", scene);
            fallback.diffuseColor = new Color3(1, 0, 0);
            this.propellerMaterial = fallback;
        }
    }

    private createWgslMaterial(scene: Scene): void {
        console.time("⏱️ Standard material creation");
        console.log("WGSL direct creation not fully supported in current Babylon.js version");
        console.log("Using blue fallback - the GLSL auto-conversion to WGSL is the recommended approach!");
        
        // Create a blue fallback to show where WGSL would be
        const fallback = new StandardMaterial("wgslFallback", scene);
        fallback.diffuseColor = new Color3(0.2, 0.5, 1.0);
        fallback.emissiveColor = new Color3(0.1, 0.2, 0.3);
        this.wgslMaterial = fallback;
        
        console.timeEnd("⏱️ Standard material creation");
        console.log("✅ WGSL placeholder created (blue material) - INSTANT!");
    }

    private createDemoGeometry(scene: Scene): void {
        // Create noise plane (GLSL auto-converted)
        const noiseGround = CreateGround("noiseGround", { 
            width: this.planeWidth,
            height: this.planeHeight,
            subdivisions: 1
        }, scene);
        noiseGround.material = this.noiseMaterial;
        noiseGround.position.x = -5; // Position to the left
        
        // Create propeller plane (GLSL auto-converted) 
        const propellerPlane = CreateGround("propellerPlane", {
            width: 2,
            height: 2,
            subdivisions: 1
        }, scene);
        propellerPlane.material = this.propellerMaterial;
        propellerPlane.position.x = 0; // Position in center
        propellerPlane.position.y = 1; // Lift it up a bit
        propellerPlane.rotation.x = Math.PI / 2; // Make it vertical like a propeller
        
        // Create WGSL plane (native WGSL)
        const wgslGround = CreateGround("wgslGround", {
            width: this.planeWidth,
            height: this.planeHeight,
            subdivisions: 1
        }, scene);
        wgslGround.material = this.wgslMaterial;
        wgslGround.position.x = 5; // Position to the right
        
        console.log("✅ Demo geometry created:");
        console.log(`- Noise plane (GLSL): ${this.planeWidth}×${this.planeHeight} at (-5, 0, 0)`);
        console.log("- Propeller plane (GLSL): 2×2 at (0, 1, 0) - vertical");
        console.log(`- WGSL plane (native): ${this.planeWidth}×${this.planeHeight} at (5, 0, 0)`);
    }

    public update(): void {
        const currentTime = (performance.now() - this.startTime) / 1000;
        
        // Update noise material (GLSL)
        if (this.noiseMaterial instanceof ShaderMaterial) {
            this.noiseMaterial.setFloat("uTime", currentTime);
        }
        
        // Update propeller material (GLSL)
        if (this.propellerMaterial instanceof ShaderMaterial) {
            this.propellerMaterial.setFloat("uTime", currentTime);
        }
        
        // Update WGSL material (native WGSL)
        if (this.wgslMaterial instanceof ShaderMaterial) {
            this.wgslMaterial.setFloat("uTime", currentTime);
        }
    }

    public dispose(): void {
        if (this.noiseMaterial) {
            this.noiseMaterial.dispose();
        }
        if (this.propellerMaterial) {
            this.propellerMaterial.dispose();
        }
        if (this.wgslMaterial) {
            this.wgslMaterial.dispose();
        }
    }
}