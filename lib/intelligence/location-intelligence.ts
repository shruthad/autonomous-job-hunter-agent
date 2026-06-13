export type LocationCategory =
  | "Bangalore Onsite"
  | "Bangalore Hybrid"
  | "India Remote"
  | "Global Remote"
  | "Not Eligible";

export function classifyLocation(location: string | null | undefined, description: string): LocationCategory {
  const text = `${location ?? ""} ${description}`.toLowerCase();
  const mentionsBangalore = /\b(bangalore|bengaluru|blr)\b/.test(text);
  const mentionsHybrid = /\bhybrid\b/.test(text);
  const mentionsOnsite = /\b(on-site|onsite|office)\b/.test(text);
  const mentionsIndia = /\b(india|ist|indian)\b/.test(text);
  const remoteWorldwide = /\b(remote worldwide|global remote|work from anywhere|remote-first|anywhere)\b/.test(text);
  const remote = /\b(remote|distributed)\b/.test(text);
  const restricted = /\b(us only|usa only|eu only|uk only|must reside|authorized to work in the united states|canada only)\b/.test(text);

  if (mentionsBangalore && mentionsHybrid) {
    return "Bangalore Hybrid";
  }
  if (mentionsBangalore && (mentionsOnsite || !remote)) {
    return "Bangalore Onsite";
  }
  if (remoteWorldwide && !restricted) {
    return "Global Remote";
  }
  if (remote && mentionsIndia && !restricted) {
    return "India Remote";
  }
  if (remote && !restricted) {
    return "Global Remote";
  }

  return "Not Eligible";
}

export function matchesLocationFilter(category: LocationCategory, filter: string) {
  if (filter === "bangalore") {
    return category === "Bangalore Onsite" || category === "Bangalore Hybrid";
  }
  if (filter === "remoteOutsideIndia") {
    return category === "Global Remote";
  }
  if (filter === "hybrid") {
    return category === "Bangalore Hybrid";
  }
  return true;
}
