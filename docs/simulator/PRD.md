# Product Requirements Document — Aeternova Solar Simulator

## 1. Vision

Make solar-system planning understandable and interactive for homeowners, students, sales teams, installers, and early-stage solar designers.

The product should feel as approachable as Tinkercad while remaining technically structured enough to grow into a professional energy-planning tool.

## 2. Target users

### Homeowner
Wants to understand whether solar can cover household consumption and what system size might fit.

### Solar prospect/customer
Wants to experiment with panel count, battery capacity, inverter size, and appliances before talking to an installer.

### Installer/sales
Wants a fast visual tool for explaining system proposals.

### Learner
Wants to understand energy flow and basic solar/electrical concepts.

## 3. Product goals

- Zero-friction first simulation.
- Visual drag-and-drop system builder.
- Every appliance can have custom wattage and schedule.
- Real-time power/energy calculations.
- Clear warnings for undersized or invalid systems.
- Persistent projects require authentication.
- Shared projects are read-only by default.
- Architecture supports progressively more realistic engineering models.

## 4. Non-goals for MVP

- Certified electrical engineering calculations.
- Automatic permitting documentation.
- Utility interconnection approval.
- Detailed PVsyst replacement.
- Protection-device certification.
- Harmonic analysis.
- Full three-phase power-quality simulation.

A visible disclaimer must state that results are estimates for planning/education and are not a substitute for professional electrical design.

## 5. Guest experience

Landing:
- Hero: "Design Your Solar System"
- CTA: "Start Simulating"
- Secondary CTA: "See Example"

No account wall.

Guest workspace:
- Add components.
- Edit components.
- Connect components.
- Simulate.
- Adjust time/date assumptions.
- See warnings and charts.
- Auto-save to local storage.

When clicking Save:
- Auth modal.
- Continue with Google/email.
- After authentication, migrate local project into cloud.

## 6. MVP component categories

### Generation
- Solar panel
- Solar array

### Conversion
- Hybrid inverter
- Grid-tied inverter
- DC/DC controller

### Storage
- Lithium battery
- Battery bank

### Grid
- PLN/grid connection
- Meter

### Electrical
- DC bus
- AC bus
- Breaker
- Fuse
- Cable
- Switch

### Loads
- Lamp
- Fan
- TV
- Refrigerator
- Air conditioner
- Water pump
- Rice cooker
- Washing machine
- Iron
- Water heater
- Computer
- Router
- Microwave
- Electric stove
- Custom appliance

## 7. Core editor

### Layout

Left:
- Component library

Center:
- Infinite canvas

Right:
- Inspector

Top:
- Project name
- Undo/redo
- Save
- Share
- Simulate toggle
- Export

Bottom:
- Simulation timeline/status

### Canvas actions

- Drag component from library.
- Drop on canvas.
- Select.
- Move.
- Duplicate.
- Delete.
- Connect ports.
- Zoom/pan.
- Multi-select.
- Snap to grid.
- Fit view.

## 8. Inspector requirements

Every relevant component supports:
- Name
- Quantity
- Rated power
- Efficiency
- Voltage
- Operating schedule
- Notes

Appliances:
- Running watts
- Standby watts
- Quantity
- Start/end time
- Days of week
- Duty cycle

Solar:
- Rated W
- Quantity
- Efficiency
- Temperature coefficient
- Orientation
- Tilt
- Optional shading factor

Battery:
- Capacity kWh
- Max charge kW
- Max discharge kW
- Round-trip efficiency
- Minimum SOC
- Initial SOC

Inverter:
- Rated AC kW
- Max PV kWp
- Efficiency
- Battery charge/discharge limits

## 9. Simulation outputs

At minimum:
- Current load kW
- Solar generation kW
- Battery charge/discharge kW
- Grid import/export kW
- Daily generation kWh
- Daily consumption kWh
- Solar self-consumption
- Battery SOC
- Estimated monthly grid cost
- Estimated monthly savings
- Peak load
- Peak solar output
- System warnings

## 10. Visual states

Healthy:
- Green status indicator

Attention:
- Amber

Error:
- Red

Examples:
- Inverter overloaded.
- Battery discharge limit exceeded.
- Battery below minimum SOC.
- Solar array exceeds inverter PV limit.
- Unconnected required port.
- Load exceeds available generation.
- Invalid DC/AC connection.

## 11. Auto-design

MVP auto-design takes:
- Monthly consumption or appliance list.
- Target solar coverage.
- Optional backup-hours target.
- Available roof capacity.

It returns:
- Recommended PV kWp.
- Panel count.
- Inverter size.
- Battery size.
- Estimated generation.
- Estimated grid dependence.

The result is explicitly labeled as a preliminary estimate.

## 12. Save/share

Guest:
- localStorage/IndexedDB project.

Authenticated:
- project record.
- version history.
- share token.

Share URL:
`https://sim.aeternova.com/share/<token>`

Shared project:
- Read-only by default.
- "Duplicate to edit" requires login.

## 13. Analytics

Track only product events, not sensitive personal information:
- simulator_started
- component_added
- component_configured
- wire_created
- simulation_run
- project_saved
- project_shared
- export_requested
- auth_completed

## 14. Acceptance criteria

A first-time user can:
1. Open the simulator.
2. Add six 550 W panels.
3. Add a 5 kW inverter.
4. Add a 10 kWh battery.
5. Add appliances.
6. Set appliance wattage and schedules.
7. Connect components.
8. Run simulation.
9. See hourly power and energy charts.
10. Save after signing in.
11. Share a read-only project.

## 15. Disclaimer

"Simulation results are estimates for planning and educational purposes. Actual system performance depends on site conditions, equipment specifications, installation quality, utility requirements, weather, and professional electrical design."
