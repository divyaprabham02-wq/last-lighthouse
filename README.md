# Last Lighthouse

A self-contained 2D horror-survival game set on an isolated lighthouse island in a dark ocean.

## Run

Open `index.html` in a modern browser, or serve the folder locally:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Controls

- **WASD / Arrow keys** — move
- **Mouse** — aim
- **Hold left mouse button** — activate flashlight

Activate the lighthouse switch and maintain the beam for 90 seconds to complete the first level. Keep the beam energy charged by releasing it when necessary while surviving the approaching creatures.

The lighthouse area is periodically crossed by thick, slowly moving fog. The fog reduces visibility and becomes more noticeable around the beacon.

An interactive cyan recharge station near the lighthouse restores beacon energy instantly when activated with **F**. Rotate the beam toward both approaching shadow figures, keep the beam active, recharge before energy depletion, and protect the lighthouse for 90 active survival seconds.

Random power interruptions temporarily dim the lighthouse beam and pause survival-time progress until power is restored.

Two red repair switches can be found around the island. Activating one with **F** restores power immediately during an outage.

Marked emergency switches provide a short temporary beam-power boost during critical situations.

Multiple mysterious shadow figures approach from varied directions. Their speeds, sway, and pursuit angles change unpredictably, making each encounter difficult to anticipate.

Later figures approach faster, and all shadow movement accelerates gradually as the survival timer progresses.

The first level cannot be completed until a repair switch has restored the lighthouse power system. After repair, players must maintain lighthouse power and keep the beam active for the full 120-second storm challenge.

The environment includes heavy rain, strong wind streaks, random lightning flashes, and animated ocean swell and chop.

Fog density, storm intensity, power-interruption duration, and shadow approach pressure escalate together as the survival timer advances.

The environment uses a nearly black sky and ocean palette, heavy fog, hard lightning flashes, deep vignette, and reduced ambient contrast for maximum atmosphere.

The final challenge combines all hazards: dense fog, heavy storm rain and lightning, randomized power failures, required repairs, emergency power switches, recharge management, and multiple fast unpredictable shadow figures. The lighthouse must remain powered and active through the full storm duration.

The final objective requires activating three lighthouse control switches in the correct sequence: **A → C → B**. An incorrect switch resets the sequence.

The complete HUD shows health, lighthouse energy, level, survival time, and score. Browser-generated audio provides ocean ambience, wind, storm lightning, and interaction effects.

After surviving the storm, players must maintain the restored lighthouse beam through the 75-second sunrise phase while carefully managing remaining energy.

A single slow-moving mysterious shadow figure emerges after the first watch and approaches the lighthouse. Its presence is revealed only at close range, and it drains the keeper's health if it reaches the beacon.