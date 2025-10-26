import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Color4 } from "@babylonjs/core/Maths/math.color";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Scene } from "@babylonjs/core/scene";
import { ShaderDemo } from "./ShaderDemo";

// Import the inspector and debug layer
import "@babylonjs/core/Debug/debugLayer";
import "@babylonjs/inspector";
import type { WebGPUEngine } from "@babylonjs/core";

/**
 * The main application class that orchestrates the Babylon.js scene.
 */
export class App {
    private readonly canvas: HTMLCanvasElement;
    private readonly engine: WebGPUEngine;
    private readonly scene: Scene;
    private shaderDemo!: ShaderDemo;

    /**
     * Initializes the Babylon.js application.
     * @param engine The Babylon.js engine instance.
     * @param canvas The HTML canvas element for rendering.
     */
    constructor(engine: WebGPUEngine, canvas: HTMLCanvasElement) {
        this.engine = engine;
        this.canvas = canvas;
        this.scene = this.createScene();
    }

    /**
     * Creates the main scene, camera, light, and a sample object.
     * @returns The created scene.
     */
    private createScene(): Scene {
        const scene = new Scene(this.engine);
        scene.clearColor = new Color4(0.2, 0.2, 0.2, 1);

        // Create a camera - position it to look down at the plane
        const camera = new ArcRotateCamera("camera", 0, Math.PI / 3, 8, Vector3.Zero(), scene);
        camera.upperBetaLimit = Math.PI / 2;
        camera.lowerBetaLimit = 0.1;
        camera.attachControl(this.canvas, true);
        
        console.log("📷 Camera created at position:", camera.position);
        console.log("📷 Camera target:", camera.target);

        // Create a light
        new HemisphericLight("light", new Vector3(0, 1, 0), scene);

        // Create our shader demo instead of a sphere
        this.shaderDemo = new ShaderDemo(scene, this.engine);

        // The inspector can be opened with Ctrl+Shift+I

        return scene;
    }

    /**
     * Starts the engine's render loop.
     */
    public run(): void {
        this.engine.runRenderLoop(() => {
            // Update our shader demo
            this.shaderDemo.update();
            
            this.scene.render();
        });

        window.addEventListener('resize', () => {
            this.engine.resize();
        });

    }
}