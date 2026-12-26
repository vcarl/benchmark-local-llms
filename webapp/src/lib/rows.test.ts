import { describe, expect, it } from "vitest";
import { hardwareLabel, type HardwareProfile, type RowsDataset } from "./rows";

const mac = (o: Partial<HardwareProfile> = {}): HardwareProfile => ({ cpu: "Apple M5 Max", cpuCores: 18, gpuCores: 40, memoryGb: 128, os: "macOS 26", ...o });
const ds = (hardware: Record<string, HardwareProfile>) => ({ hardware }) as unknown as RowsDataset;

describe("hardwareLabel", () => {
  it("is the CPU and memory when they identify the machine", () => {
    expect(hardwareLabel(ds({ a: mac(), b: mac({ cpu: "Ryzen", memoryGb: 64 }) }), "a")).toBe("Apple M5 Max 128GB");
  });
  it("adds the first field that differs between machines sharing a label", () => {
    const d = ds({ a: mac(), b: mac({ gpuCores: 32, os: "macOS 27" }), c: mac({ cpu: "Ryzen" }) });
    expect(hardwareLabel(d, "a")).toBe("Apple M5 Max 128GB, 40 GPU cores");
    expect(hardwareLabel(d, "b")).toBe("Apple M5 Max 128GB, 32 GPU cores");
    expect(hardwareLabel(d, "c")).toBe("Ryzen 128GB");
  });
  it("falls through to CPU cores, then the OS", () => {
    expect(hardwareLabel(ds({ a: mac(), b: mac({ cpuCores: 16 }) }), "b")).toBe("Apple M5 Max 128GB, 16 CPU cores");
    expect(hardwareLabel(ds({ a: mac(), b: mac({ os: "macOS 27" }) }), "b")).toBe("Apple M5 Max 128GB, macOS 27");
  });
  it("is the id when the profile is unknown", () => {
    expect(hardwareLabel(ds({}), "x")).toBe("x");
  });
});
