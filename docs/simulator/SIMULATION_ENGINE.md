# Simulation Engine Specification

## 1. Philosophy

The engine is an energy-flow approximation, not a certified electrical solver.

Use SI-style units internally:
- Power: kW
- Energy: kWh
- Voltage: V
- Current: A
- Capacity: kWh
- Time: hours

## 2. Core entities

```ts
type SimulationStep = {
  timestamp: string
  solarKw: number
  loadKw: number
  batteryChargeKw: number
  batteryDischargeKw: number
  gridImportKw: number
  gridExportKw: number
  batterySoc: number
}

type SimulationResult = {
  steps: SimulationStep[]
  totals: {
    solarKwh: number
    loadKwh: number
    gridImportKwh: number
    gridExportKwh: number
    batteryChargeKwh: number
    batteryDischargeKwh: number
  }
  peaks: {
    loadKw: number
    solarKw: number
  }
  warnings: SimulationWarning[]
}
```

## 3. Load model

For a device:

`load_kW = running_watts / 1000 × quantity × duty_cycle`

When off:
`load_kW = standby_watts / 1000 × quantity`

Schedule determines whether device is active.

## 4. Solar model

MVP model:

`Psolar = Pnominal × irradiance_factor × temperature_factor × shading_factor`

Where:
- Pnominal = panel W × quantity / 1000
- irradiance_factor = 0..1
- temperature_factor = 1 + tempCoefficient × (cellTemp - referenceTemp)
- shading_factor = 0..1

For MVP, irradiance can come from a normalized default curve.

Default clear-day normalized curve:
```text
00 0.00
01 0.00
02 0.00
03 0.00
04 0.00
05 0.03
06 0.12
07 0.25
08 0.42
09 0.60
10 0.78
11 0.91
12 1.00
13 0.98
14 0.90
15 0.76
16 0.58
17 0.36
18 0.16
19 0.04
20+ 0.00
```

Later replace with location/date/weather data.

## 5. Inverter model

`AC_output <= inverter_rated_kW`

`PV_input <= inverter_max_pv_kWp`

Conversion:
`AC = DC × efficiency`

If required AC exceeds rating:
- cap output
- create `INVERTER_OVERLOAD` warning.

## 6. Battery model

State:
- capacity kWh
- SOC
- min SOC
- max charge kW
- max discharge kW
- charge efficiency
- discharge efficiency

SOC energy:
`E = capacity × SOC`

Charging:
`E_new = E + input_kWh × charge_efficiency`

Discharging:
`E_new = E - output_kWh / discharge_efficiency`

Clamp:
`minEnergy <= E_new <= capacity`

## 7. Dispatch order

Default:
1. Solar serves loads.
2. Surplus solar charges battery.
3. Remaining surplus exports to grid if grid export is enabled.
4. If solar is insufficient, battery serves load.
5. Remaining deficit imports from grid.

This order should be configurable later.

## 8. Grid cost

`grid_cost = grid_import_kWh × tariff`

If export compensation exists:
`export_credit = grid_export_kWh × export_rate`

`net_cost = grid_cost - export_credit`

MVP can default export rate to zero.

## 9. Solar savings

Baseline:
`baseline_cost = total_load_kWh × tariff`

Solar scenario:
`solar_cost = grid_import_kWh × tariff - export_credit`

`estimated_savings = baseline_cost - solar_cost`

## 10. Battery backup

Backup hours approximation:

`backup_hours = usable_battery_kWh / critical_load_kW`

`usable_battery_kWh = capacity × (maxSOC - minSOC)`

## 11. Warning codes

```text
INVERTER_OVERLOAD
PV_OVERSIZE
BATTERY_CHARGE_LIMIT
BATTERY_DISCHARGE_LIMIT
BATTERY_MIN_SOC
GRID_IMPORT_REQUIRED
UNCONNECTED_PORT
INVALID_CONNECTION
NO_GENERATION
HIGH_PEAK_LOAD
```

## 12. Future engineering layers

Phase 2:
- location-specific solar irradiance
- weather data
- month-by-month simulation
- roof shading
- panel temperature
- cable losses

Phase 3:
- MPPT/string sizing
- DC voltage windows
- phase balancing
- power factor
- protection devices
- detailed electrical constraints

## 13. Testing

Golden scenarios:
1. Load only.
2. Solar > load.
3. Solar < load.
4. Battery charging.
5. Battery discharging.
6. Battery reaches min SOC.
7. Inverter overload.
8. PV exceeds inverter limit.
9. Grid disabled.
10. Export enabled.

All calculations need deterministic tests.
