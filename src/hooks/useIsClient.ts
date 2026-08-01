import { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** True once past hydration, false during SSR and the client's first hydration render — so
 * server and first-client output stay identical. Built on useSyncExternalStore instead of an
 * effect + setState, which react-hooks/set-state-in-effect flags as a cascading-render risk. */
export function useIsClient(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => true,
        () => false,
    );
}
