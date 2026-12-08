import { world } from "@minecraft/server";

function check(label, test) {
  try {
    const result = test();
    return { label, ok: !!result, detail: String(result) };
  } catch (error) {
    return { label, ok: false, detail: String(error) };
  }
}

function runProbe(player) {
  const results = [
    check("Typed arrays", () => {
      const data = new Float32Array(16);
      data[0] = 1.25;
      return data[0] === 1.25;
    }),
    check("DataView binary access", () => {
      const buffer = new ArrayBuffer(8);
      const view = new DataView(buffer);
      view.setFloat32(0, 2.5, true);
      return view.getFloat32(0, true) === 2.5;
    }),
    check("BigInt", () => typeof BigInt === "function"),
    check("TextEncoder", () => typeof TextEncoder === "function"),
    check("TextDecoder", () => typeof TextDecoder === "function"),
    check("WebAssembly", () => typeof WebAssembly !== "undefined"),
    check("fetch", () => typeof fetch === "function"),
    check("File", () => typeof File === "function"),
    check("Blob", () => typeof Blob === "function"),
    check("SharedArrayBuffer", () => typeof SharedArrayBuffer === "function")
  ];

  const passed = results.filter(x => x.ok).length;
  const lines = results.map(x => (x.ok ? "§aYES§r " : "§cNO§r  ") + x.label + ": " + x.detail);
  player.sendMessage("§5[Living World AI Test]§f Runtime checks: " + passed + "/" + results.length);
  for (const line of lines) player.sendMessage(line);
  player.sendMessage("§eThis is only a compatibility probe. It does not load or run DialoGPT.");
  console.warn("[Living World AI Test] " + JSON.stringify(results));
}

world.afterEvents.playerSpawn.subscribe((event) => {
  if (!event.initialSpawn) return;
  runProbe(event.player);
});
