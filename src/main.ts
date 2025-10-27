import "./style.css";
import { WebGPUEngine } from "@babylonjs/core/Engines/webgpuEngine";
import { App } from "./core/app";

// The canvas element for rendering
const canvas = document.getElementById("renderCanvas") as HTMLCanvasElement;

// Main function to initialize the engine and start the app
async function main() {
    console.log("Checking WebGPU support...");

    if (await WebGPUEngine.IsSupportedAsync) {
        console.log("WebGPU is supported. Initializing engine...");
        
        // Create the WebGPU engine with retina display support
        const engine = new WebGPUEngine(canvas, {
            adaptToDeviceRatio: true,  // This enables device pixel ratio for retina displays
            antialias: true
        });
        await engine.initAsync();

        console.log("Engine initialized. Creating application...");

        // Create the app instance, passing the engine and canvas
        const app = new App(engine, canvas);
        
        // Run the application (now async)
        await app.run();

    } else {
        console.error("WebGPU is not supported on this browser/device.");
    }
}

// Run the main function
main();
