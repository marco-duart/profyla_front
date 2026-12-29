import {
  clearAllProgress,
  elapsedSeconds,
  EMPTY_PROGRESS,
  keepKnownTraits,
  loadProgress,
  saveProgress,
  toggleTrait,
} from "./in-depth-disc";

describe("andamento do DISC aprofundado", () => {
  beforeEach(() => sessionStorage.clear());

  it("guarda por convite e apaga tudo ao sair da conta, sem tocar no resto", () => {
    sessionStorage.setItem("outra-coisa", "fica");
    saveProgress(1, { ...EMPTY_PROGRESS, natural: ["t01"] });
    saveProgress(2, { ...EMPTY_PROGRESS, natural: ["t02"] });

    expect(loadProgress(1).natural).toEqual(["t01"]);
    clearAllProgress();

    expect(loadProgress(1)).toEqual(EMPTY_PROGRESS);
    expect(loadProgress(2)).toEqual(EMPTY_PROGRESS);
    expect(sessionStorage.getItem("outra-coisa")).toBe("fica");
  });

  it("descarta conteúdo corrompido e traços que não existem mais", () => {
    sessionStorage.setItem("profyla:in-depth-disc:3", "{quebrado");
    expect(loadProgress(3)).toEqual(EMPTY_PROGRESS);

    const kept = keepKnownTraits({ ...EMPTY_PROGRESS, natural: ["t01", "zz"] }, [{ id: "t01", label: "Calmo" }]);
    expect(kept.natural).toEqual(["t01"]);
  });

  it("marca, desmarca e mede a duração em segundos", () => {
    expect(toggleTrait(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleTrait(["a", "b"], "a")).toEqual(["b"]);
    expect(elapsedSeconds(1_000, 413_200)).toBe(412);
    expect(elapsedSeconds(null, 5_000)).toBe(0);
  });
});
