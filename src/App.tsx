import { useState } from "react";
import { flushSync } from "react-dom";
import {
  effectLabels,
  studies,
  type Direction,
  type Result,
  type Species,
  type Study,
} from "./studies";

const effectSymbols = {
  positive: "+",
  negative: "−",
  "no-effect-detected": "○",
  untested: "–",
};

const legendLabels = {
  ...effectLabels,
  positive: "Positive",
  negative: "Negative",
  "no-effect-detected": "Not detected",
};

type Measurement = Study["measurements"][number];
type StudySelection = {
  measurement: Measurement;
  direction?: Direction;
};

function SpeciesPortrait({ species, defer }: { species: Species; defer: boolean }) {
  return (
    <figure className="species">
      <img
        src={species.image}
        alt={species.alt}
        width={480}
        height={480}
        loading={defer ? "lazy" : undefined}
        decoding="async"
      />
      <figcaption>
        <strong>{species.name}</strong>
        <i>{species.scientificName}</i>
      </figcaption>
    </figure>
  );
}

function EffectButton({
  result,
  direction,
  from,
  to,
  open,
  evidenceId,
  onClick,
}: {
  result: Result;
  direction: Direction;
  from: Species;
  to: Species;
  open: boolean;
  evidenceId: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="effect-button"
      data-direction={direction}
      data-effect={result.effect}
      aria-expanded={open}
      aria-controls={evidenceId}
      aria-label={`${result.treatment ?? from.name} on ${to.name}. ${effectLabels[result.effect]}. ${result.label}. View evidence.`}
      onClick={onClick}
    >
      <span className="effect-arrow" aria-hidden="true">
        <span className="effect-symbol">{effectSymbols[result.effect]}</span>
      </span>
      <span className="effect-label">{result.label}</span>
      {result.treatment && <span className="effect-treatment">{result.treatment}</span>}
    </button>
  );
}

function EvidencePanel({
  id,
  result,
  study,
  from,
  to,
}: {
  id: string;
  result: Result | undefined;
  study: Study;
  from: Species;
  to: Species;
}) {
  return (
    <div
      id={id}
      className="evidence"
      hidden={!result}
      role="region"
      aria-labelledby={`${id}-heading`}
      tabIndex={-1}
    >
      {result && (
        <>
          <h3 id={`${id}-heading`}>{result.treatment ?? from.name} → {to.name}</h3>
          <dl>
            <div>
              <dt>Hypothesis</dt>
              <dd>{result.hypothesis}</dd>
            </div>
            <div>
              <dt>Operationalization</dt>
              <dd>{result.operationalization}</dd>
            </div>
            <div>
              <dt>Context</dt>
              <dd>{study.context}</dd>
            </div>
            <div>
              <dt>Evidence</dt>
              <dd>
                {result.evidence}
                <ul className="references">
                  {result.references.map((reference) => (
                    <li key={reference.url}><a href={reference.url}>{reference.label}</a></li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </>
      )}
    </div>
  );
}

function StudyComparison({
  study,
  defer,
  selection,
  onChange,
}: {
  study: Study;
  defer: boolean;
  selection: StudySelection;
  onChange: (selection: StudySelection) => void;
}) {
  const { measurement, direction } = selection;
  const evidenceId = `evidence-${study.id}`;
  const [left, right] = study.pair;

  function toggleDirection(next: Direction) {
    onChange({ measurement, direction: direction === next ? undefined : next });
  }

  return (
    <section className="study" aria-labelledby={`title-${study.id}`}>
      <header className="study-header">
        <div className="study-heading">
          <div className="study-heading-line">
            <h2 id={`title-${study.id}`}>{study.citation}</h2>
            <a href={study.source} aria-label={`Read paper by ${study.citation}`}>Paper <span aria-hidden="true">↗</span></a>
            {study.openThesis && (
              <a href={study.openThesis} aria-label={`Open thesis with the experiment by ${study.citation}`}>
                Open thesis <span aria-hidden="true">↗</span>
              </a>
            )}
          </div>
          <p>{study.context}</p>
        </div>
        <fieldset className="measurements">
          <legend>Measurement</legend>
          <div className="measurement-options">
            {study.measurements.map((option) => (
              <label key={option.label}>
                <input
                  type="radio"
                  name={`measurement-${study.id}`}
                  checked={option === measurement}
                  onChange={() => onChange({ measurement: option, direction })}
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </header>
      <div className="comparison">
        <SpeciesPortrait species={left} defer={defer} />
        <div className="effects">
          <EffectButton
            result={measurement.results.forward}
            direction="forward"
            from={left}
            to={right}
            open={direction === "forward"}
            evidenceId={evidenceId}
            onClick={() => toggleDirection("forward")}
          />
          <EffectButton
            result={measurement.results.reverse}
            direction="reverse"
            from={right}
            to={left}
            open={direction === "reverse"}
            evidenceId={evidenceId}
            onClick={() => toggleDirection("reverse")}
          />
        </div>
        <SpeciesPortrait species={right} defer={defer} />
      </div>
      <EvidencePanel
        id={evidenceId}
        result={direction ? measurement.results[direction] : undefined}
        study={study}
        from={direction === "reverse" ? right : left}
        to={direction === "reverse" ? left : right}
      />
    </section>
  );
}

function StudyOverview({
  open,
  onEvidence,
}: {
  open: boolean;
  onEvidence: (study: Study, measurement: Measurement) => void;
}) {
  return (
    <section className="study-overview" id="study-overview" hidden={!open} aria-label="Cross-study comparison">
      <p className="overview-definition">
        Invasional meltdown proposes that earlier invaders can help later invaders succeed or amplify their impacts.
      </p>
      <table className="overview-table" role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th scope="col" role="columnheader">Study</th>
            <th scope="col" role="columnheader">What was measured?</th>
            <th scope="col" role="columnheader">What claim was tested?</th>
          </tr>
        </thead>
        <tbody role="rowgroup">
          {studies.map((study) => (
            <tr key={study.id} role="row">
              <th scope="row" role="rowheader">{study.citation}</th>
              <td role="cell">
                <span className="overview-mobile-label" aria-hidden="true">What was measured?</span>
                <p>{study.overview.measurement}</p>
                <div className="overview-evidence">
                  {study.measurements.map((measurement) => (
                    <button
                      type="button"
                      key={measurement.label}
                      aria-controls={`evidence-${study.id}`}
                      aria-label={`${measurement.label} evidence for ${study.citation}`}
                      onClick={() => onEvidence(study, measurement)}
                    >
                      {measurement.label} <span aria-hidden="true">↘</span>
                    </button>
                  ))}
                </div>
              </td>
              <td role="cell">
                <span className="overview-mobile-label" aria-hidden="true">What claim was tested?</span>
                <p>{study.overview.claim}</p>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

export function App() {
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [selections, setSelections] = useState<Partial<Record<string, StudySelection>>>({});

  function updateSelection(study: Study, selection: StudySelection) {
    setSelections((current) => ({ ...current, [study.id]: selection }));
  }

  function openEvidence(study: Study, measurement: Measurement) {
    // Reveal the panel before moving keyboard focus to it.
    flushSync(() => updateSelection(study, { measurement, direction: "forward" }));
    const panel = document.getElementById(`evidence-${study.id}`);
    panel?.focus({ preventScroll: true });
    panel?.scrollIntoView({ block: "start" });
  }

  return (
    <main>
      <header className="intro">
        <h1>Invasional Meltdown — Do invaders help each other?</h1>
      </header>
      <div className="comparison-tools">
        <ul className="legend" aria-label="Effect symbols">
          {(Object.keys(legendLabels) as (keyof typeof legendLabels)[]).map((effect) => (
            <li key={effect} data-effect={effect}>
              <span className="effect-symbol" aria-hidden="true">{effectSymbols[effect]}</span>
              {legendLabels[effect]}
            </li>
          ))}
        </ul>
        <button
          type="button"
          className="overview-toggle"
          aria-expanded={overviewOpen}
          aria-controls="study-overview"
          onClick={() => setOverviewOpen((open) => !open)}
        >
          Compare studies <span aria-hidden="true" />
        </button>
      </div>
      <StudyOverview open={overviewOpen} onEvidence={openEvidence} />
      {studies.map((study, index) => (
        <StudyComparison
          key={study.id}
          study={study}
          defer={index > 0}
          selection={selections[study.id] ?? { measurement: study.measurements[0] }}
          onChange={(selection) => updateSelection(study, selection)}
        />
      ))}
    </main>
  );
}
