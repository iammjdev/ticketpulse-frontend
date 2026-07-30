import { useEffect } from 'react';
import { useQueueStore } from '@/store/useQueueStore';

export const useQueueSSE = () => {
    const { eventId, userId, status, setQueuePosition, setStatus, setError } = useQueueStore();

    useEffect(() => {
        // Connect to SSE stream only when waiting in queue
        if (!eventId || !userId || status !== 'WAITING') {
            return;
        }

        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:8080';
        const sseUrl = `${backendUrl}/api/v1/queue/stream?event_id=${eventId}&user_id=${userId}`;

        const eventSource = new EventSource(sseUrl);

        // 1. Listen to default periodic message stream
        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (typeof data.queue_position === 'number') {
                    setQueuePosition(data.queue_position);
                }
            } catch (err) {
                console.error('Failed to parse SSE event data:', err);
            }
        };

        // 2. Listen to named 'ready' event when user reaches rank #1
        eventSource.addEventListener('ready', () => {
            setStatus('READY');
            eventSource.close(); // Gracefully close SSE connection when ready
        });

        // 3. Handle actual connection errors
        eventSource.onerror = (err) => {
            // Avoid firing error if connection was cleanly closed or already in READY/RESERVED state
            if (eventSource.readyState === EventSource.CLOSED) {
                return;
            }
            console.error('SSE connection error:', err);
            setError('Connection to virtual waiting room lost.');
            eventSource.close();
        };

        return () => {
            eventSource.close();
        };
    }, [eventId, userId, status, setQueuePosition, setStatus, setError]);
};