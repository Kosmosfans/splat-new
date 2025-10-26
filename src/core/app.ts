import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { Color4 } from "@babylonjs/core/Maths/math.color";
import { Engine } from "@babylonjs/core/Engines/engine";
import { HemisphericLight } from "@babylonjs/core/Lights/hemisphericLight";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateSphere } from "@babylonjs/core/Meshes/Builders/sphereBuilder";
import { Scene } from "@babylonjs/core/scene";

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

        // Create a camera
        const camera = new ArcRotateCamera("camera", -Math.PI / 2, Math.PI / 2.5, 3, Vector3.Zero(), scene);
        camera.upperBetaLimit = Math.PI / 2;
        camera.attachControl(this.canvas, true);

        // Create a light
        new HemisphericLight("light", new Vector3(0, 1, 0), scene);

        // Create a test sphere
        CreateSphere("sphere", { diameter: 1 }, scene);

        // The inspector can be opened with Ctrl+Shift+I

        return scene;
    }

    /**
     * Starts the engine's render loop.
     */
    public run(): void {
        this.engine.runRenderLoop(() => {
            this.scene.render();
        });

        window.addEventListener('resize', () => {
            this.engine.resize();
        });
    }
}