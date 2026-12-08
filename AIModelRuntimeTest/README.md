# Living World AI Runtime Test 1.0.1

This is a **separate diagnostic behavior pack**. It does not replace Living World and does not modify the existing `/world` command.

## What it tests

On the first spawn in a world, it reports whether the Minecraft Education script runtime exposes:

- Typed arrays and binary DataView operations
- BigInt
- TextEncoder / TextDecoder
- WebAssembly
- fetch
- File / Blob
- SharedArrayBuffer

The results appear in chat and in the Content Log.

## Important

This is **not the AI model** and does not generate AI replies. It is a first compatibility check before choosing an inference implementation.

The selected DialoGPT-small repository contains a 351 MB `model.safetensors` file. The model weights are not included in this probe. A model file alone cannot run: the pack also needs a compatible inference engine and a supported way to read the model data.

Minecraft Bedrock scripts run in a customized QuickJS environment. The Bedrock scripting environment reference documents typed arrays and DataView, but does not document a normal Node.js filesystem API or a general model-loading API. WebAssembly and asset-file access must not be assumed to work.

## Install

1. Download the ZIP of this branch.
2. Extract it.
3. Open `AIModelRuntimeTest/manifest.json` and `scripts/main.js` should be inside the pack folder.
4. Zip the **contents** of `AIModelRuntimeTest` (manifest.json at the ZIP root) and rename the ZIP to `LivingWorldAI-RuntimeTest.mcpack`.
5. Import it into Minecraft Education.
6. Activate it in a **copy** of a test world.
7. Join the world and copy the chat results back for analysis.

The pack uses @minecraft/server 2.0.0 and min_engine_version 1.21.90 as a conservative compatibility target. It has not yet been tested on the user's PC or iPhone.

## Source

- Model: https://huggingface.co/microsoft/DialoGPT-small
- Bedrock scripting environment: https://wiki.bedrock.dev/scripting/api-environment.html
