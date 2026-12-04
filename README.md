# Reinos de Valen 2D

Cliente Godot 4 / GDScript independente. A cena inicial é uma fundação técnica sem gameplay ou assets finais. Nenhum servidor multiplayer foi implementado ou escolhido nesta fase.

No PowerShell, configure a Godot localmente (ajuste o caminho no seu computador):

```powershell
$env:VALEN_GODOT = 'E:\Godot\Godot_v4.7.2-stable_win64_console.exe'
.\tools\godot.ps1              # executar
.\tools\godot.ps1 -Editor      # abrir editor
.\tools\godot.ps1 -Headless    # importar e validar projeto
.\tools\godot.ps1 -Capture     # captura real em artifacts/foundation.png
```

SpriteCook: as skills estão disponíveis no Codex; conexão MCP e autenticação dependem da ativação do plugin e de OAuth. Não coloque credenciais no projeto. Ao receber sprites e metadados de quadros, importe-os em `client/assets`, crie `SpriteFrames` e use `AnimatedSprite2D`.
