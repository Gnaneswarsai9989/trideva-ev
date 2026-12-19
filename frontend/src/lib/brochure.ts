/**
 * Full specifications and features from the 2026 product brochure, keyed by model name.
 * The short specs (top speed, voltage…) still come from Admin → Products; this fills in the rest.
 */
export type BrochureModel = { tagline: string; specs: [string, string][]; features: string[] };

export const BROCHURE: Record<string, BrochureModel> = {
  stormx: {
    tagline: "Six ways to storm",
    specs: [
      ["Top speed", "25 km/h"],
      ["Voltage", "60 V / 72 V"],
      ["Range per charge", "50–250 km"],
      ["Controller", "30 A"],
      ["Wheel size (F/R)", "12″ / 12″"],
      ["Tyres (F/R)", "90/90-12 Tubeless"],
      ["Under-seat storage", "45 L"],
      ["Front suspension", "31-tube front fork"],
      ["Rear suspension", "Heavy-duty adjustable"],
      ["Front / rear brake", "Disc / Drum"],
      ["Lighting", "LED"],
      ["Paint finish", "PU paint"],
      ["Passenger footrest", "Yes"],
    ],
    features: ["LED lights", "Hill hold assist", "Cruise control", "Reverse gear", "Remote locking", "USB charging", "Parking function"],
  },
  gravix: {
    tagline: "Pick your shade",
    specs: [
      ["Rated power", "250 W"],
      ["Motor type", "BLDC hub motor"],
      ["Voltage", "48 / 60 / 72 V"],
      ["Controller", "30 A"],
      ["Top speed", "25 km/h"],
      ["Range per charge", "50–150 km"],
      ["Wheel size (F/R)", "12″ / 10″"],
      ["Tyres (F/R)", "90/90-12 / 3.0-10"],
      ["Seating", "2 people + luggage"],
      ["Boot space", "20 L"],
      ["Ground clearance", "270 mm"],
      ["Lighting", "LED"],
      ["Speedometer", "Digital LCD"],
      ["Front suspension", "Telescopic (30 tube)"],
      ["Rear suspension", "Adjustable hydraulic"],
      ["Front / rear brake", "Disc / Drum"],
      ["Frame", "7220"],
      ["Battery box", "1 mm"],
      ["Paint finish", "PU paint"],
      ["Battery connection", "Anderson plug with lead-acid connection line"],
    ],
    features: ["Hill hold", "Cruise control", "3-speed selector", "Reverse gear", "P gear", "Repair function", "ABS", "Anti-theft alarm", "USB port"],
  },
};

export const brochureFor = (name?: string) => (name ? BROCHURE[name.trim().toLowerCase()] : undefined);
