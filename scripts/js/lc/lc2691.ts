type Draftable = { [key: string | symbol]: unknown };

const isObject = (val: unknown): val is object =>
  typeof val === "object" && val !== null;

interface DraftState {
  base: object;
  copy: Draftable | unknown[] | null;
  modified: boolean;
  drafts: Map<string | symbol, unknown>;
}

class ImmutableHelper<T extends object> {
  DRAFT_STATE = Symbol();
  base: T;
  constructor(obj: T) {
    this.base = obj;
  }
  produce(recipe: (draft: T) => void): T {
    const { DRAFT_STATE, base } = this;
    const createDraft = (base: unknown): unknown => {
      if (!isObject(base)) {
        return base;
      }

      const state: DraftState = {
        base,
        copy: null,
        modified: false,
        drafts: new Map(),
      };

      const handler: ProxyHandler<object> = {
        get(target, prop) {
          if (prop === DRAFT_STATE) {
            return state;
          }
          const source = (state.copy ?? state.base) as Draftable;
          const value = source[prop];
          if (isObject(value)) {
            if (!state.drafts.has(prop)) {
              state.drafts.set(prop, createDraft(value));
            }
            return state.drafts.get(prop);
          }
          return value;
        },
        set(target, prop, value) {
          if (!state.modified) {
            state.modified = true;
            state.copy = Array.isArray(state.base)
              ? [...(state.base as unknown[])]
              : { ...state.base };
          }
          (state.copy as Draftable)[prop] = value;
          state.drafts.delete(prop);
          return true;
        },
      };
      return new Proxy(base, handler);
    };

    const finalize = (draft: unknown): unknown => {
      const state = (draft as Draftable | null | undefined)?.[DRAFT_STATE] as
        DraftState | undefined;
      if (!state) {
        return draft;
      }
      let hasChildChange = false;
      for (const [prop, childDraft] of state.drafts) {
        const finalized = finalize(childDraft);
        const source = (state.copy ?? state.base) as Draftable;
        if (finalized !== source[prop]) {
          hasChildChange = true;
          if (!state.copy) {
            state.copy = Array.isArray(state.base)
              ? [...(state.base as unknown[])]
              : { ...state.base };
          }
          (state.copy as Draftable)[prop] = finalized;
        }
      }
      if (!state.modified && !hasChildChange) {
        return state.base;
      }
      return state.copy;
    };
    const draft = createDraft(base) as T;
    recipe(draft);
    return finalize(draft) as T;
  }
}

export default ImmutableHelper;
