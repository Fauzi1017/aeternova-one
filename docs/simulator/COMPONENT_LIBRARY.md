# Component Library

Each component has a stable `type`, defaults, validation rules, ports, and simulation behavior.

## Schema

```ts
type ComponentDefinition = {
  type: string
  category: string
  label: string
  icon: string
  ports: PortDefinition[]
  defaults: Record<string, unknown>
}
```

## Solar Panel

```yaml
type: solar_panel
label: Solar Panel
defaults:
  ratedPowerW: 550
  efficiency: 21.5
  quantity: 1
  temperatureCoefficient: -0.0035
  shadingFactor: 1
  tiltDeg: 15
  azimuthDeg: 180
ports:
  - pv_out
```

## Hybrid Inverter

```yaml
type: hybrid_inverter
label: Hybrid Inverter
defaults:
  ratedAcKw: 5
  maxPvKwp: 6.5
  efficiency: 0.97
  maxChargeKw: 5
  maxDischargeKw: 5
ports:
  - pv_in
  - battery
  - ac_out
  - grid
```

## Battery

```yaml
type: battery
label: Battery
defaults:
  capacityKwh: 10
  initialSoc: 0.8
  minSoc: 0.2
  maxChargeKw: 5
  maxDischargeKw: 5
  chargeEfficiency: 0.95
  dischargeEfficiency: 0.95
ports:
  - dc
```

## Grid

```yaml
type: grid
label: PLN Grid
defaults:
  voltageV: 230
  tariffPerKwh: 1444
  exportEnabled: false
  exportRatePerKwh: 0
ports:
  - ac
```

## Household Appliance

```yaml
type: appliance
label: Appliance
defaults:
  runningWatts: 100
  standbyWatts: 0
  quantity: 1
  dutyCycle: 1
  schedule:
    start: "18:00"
    end: "22:00"
    days: [1,2,3,4,5,6,7]
ports:
  - ac
```

## Preset appliances

```text
lamp               10 W
LED TV            100 W
fan                45 W
refrigerator      120 W
AC 1 PK           750 W
AC 1.5 PK        1100 W
water pump        250 W
rice cooker       300 W
washing machine   400 W
iron              350 W
water heater     1200 W
computer          300 W
router              15 W
microwave         900 W
electric stove   1000 W
```

These are editable estimates, not manufacturer specifications.

## Connection rules

Allowed MVP paths:

```text
solar_panel → inverter.pv_in
battery → inverter.battery
inverter.ac_out → load
grid → inverter.grid
inverter.ac_out → grid
```

Do not allow:
- AC load directly to solar DC output.
- Battery directly to AC appliance.
- Two outputs directly connected without an intermediary.

The validator returns a structured error:
```ts
{
  code: "INVALID_CONNECTION",
  message: "A DC solar output cannot connect directly to an AC appliance."
}
```
