"use client";

import { useEffect } from "react";
import { myCamps } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Chip, Radio, RadioGroup, TextLink } from "@/components/ui.tsx";
import { plural } from "@/lib/format.ts";
import { PEOPLE } from "@/lib/seed.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

export default function Projects() {
  const { state, dispatch } = useStore();
  const go = useGo();
  const pick = useParam("pick");
  const camps = myCamps(state);
  const toClaim = state.camps.filter((c) => c.unclaimed && c.claimContact?.email === PEOPLE.alice.email);

  useEffect(() => {
    if (pick && camps.some((c) => c.id === pick)) {
      dispatch({ type: "SET_ACTIVE_CAMP", campId: pick });
      go("/camp");
    }
  }, [pick]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <PhoneApp title="Your projects" back="/camp" camp={false}>
      <p className="muted">You&apos;re a lead or contact for {plural(camps.length, "project")}.</p>
      <RadioGroup label="Your projects">
      {camps.map((c) => {
        const n = state.containers.filter((x) => x.campId === c.id && !x.archived).length;
        return (
          <Radio key={c.id} label={c.name} selected={c.id === state.activeCampId}
            sub={`${plural(n, "container")} · ${c.kind.toLowerCase()}`}
            end={<Chip tone={c.registration === "Approved" ? "success" : "warning"}>{c.registration === "Approved" ? `Approved ${state.edition.year}` : "Registration pending"}</Chip>}
            onToggle={() => { dispatch({ type: "SET_ACTIVE_CAMP", campId: c.id }); go("/camp"); }} />
        );
      })}
      </RadioGroup>
      {toClaim.length ? (
        <Banner title="Containers from 2026 to claim" icon="mail">
          {toClaim.map((c) => c.name).join(", ")}. <TextLink href="/camp/claim/email">Open the claim email</TextLink>
        </Banner>
      ) : null}
      <p className="cx-hint">Theme camps, artworks and mutant vehicles all come from the Contributors App, and each one manages its own containers.</p>
    </PhoneApp>
  );
}
