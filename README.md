# Living World

A JavaScript-only Minecraft Education / Bedrock behaviour pack. No external AI service is used.

## Test commands

After activating the behavior pack in a world, try:

```text
/livingworld:world hello
/scriptevent livingworld:chat hello
/livingworld:world what have you noticed
/livingworld:world create a quest
```

The script-event command is the stable chat fallback. Ordinary chat interception is optional because the chat-send event is pre-release in the Script API.

The older `!world` chat shortcut works only when the chat-send event is available. The command namespace in this build is `livingworld:world`, not `/world`.

## Compatibility

Manifest dependency: `@minecraft/server` 2.0.0, minimum engine version 1.21.90. The add-on has not yet been verified in-game on Minecraft Education V26.33. If the pack imports but does not respond, enable Content Log GUI and Content Log File under Settings > Creator, re-enter the world, and inspect the first scripting error.

## Offline conversation model

The pack includes a bundled statistical trigram language model in `scripts/brain/textModel.js`. It is not a neural transformer. Its vocabulary, grammar and reasoning are limited by its compact training corpus. No external model download or network connection is used.

## Safety and control

World changes remain restricted to the validated action registry and command bridge. Player-killing commands are blocked.
