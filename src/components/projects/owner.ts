import { company, personById } from "@/data/site";
import type { Owner } from "@/lib/contract";

export function ownerName(owner: Owner) {
  return owner === "studio" ? company.name : personById(owner).name;
}
