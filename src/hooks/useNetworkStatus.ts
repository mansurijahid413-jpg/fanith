import { useEffect, useState, useCallback } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';

export interface NetworkStatus {
    isOnline: boolean;
    isInternetReachable: boolean | null;
    connectionType: string | null;
    isChecking: boolean;
}

const DEFAULT_STATUS: NetworkStatus = {
    isOnline: true,
    isInternetReachable: true,
    connectionType: null,
    isChecking: true,
};

/**
 * Production-ready hook for tracking real-time network connectivity.
 *
 * - Uses NetInfo to subscribe to connectivity events.
 * - Returns isOnline (has connection), isInternetReachable (actual internet),
 *   connectionType (wifi/cellular/etc), and isChecking (initial load).
 */
export function useNetworkStatus(): NetworkStatus {
    const [status, setStatus] = useState<NetworkStatus>(DEFAULT_STATUS);

    const handleNetInfoChange = useCallback((state: NetInfoState) => {
        setStatus({
            isOnline: state.isConnected ?? false,
            isInternetReachable: state.isInternetReachable,
            connectionType: state.type,
            isChecking: false,
        });
    }, []);

    useEffect(() => {
        // Fetch once immediately on mount
        NetInfo.fetch().then(handleNetInfoChange);

        // Subscribe to changes
        const unsubscribe = NetInfo.addEventListener(handleNetInfoChange);

        return () => {
            unsubscribe();
        };
    }, [handleNetInfoChange]);

    return status;
}
