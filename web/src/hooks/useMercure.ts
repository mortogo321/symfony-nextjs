'use client';

import { useEffect, useCallback, useRef } from 'react';

const MERCURE_URL = process.env.NEXT_PUBLIC_MERCURE_URL || 'http://localhost:9090/.well-known/mercure';

interface MercureMessage<T = unknown> {
  '@id': string;
  '@type': string;
  data?: T;
}

export function useMercure<T = unknown>(
  topic: string | string[],
  onMessage: (data: MercureMessage<T>) => void
) {
  const eventSourceRef = useRef<EventSource | null>(null);
  const onMessageRef = useRef(onMessage);

  // Keep callback ref updated
  useEffect(() => {
    onMessageRef.current = onMessage;
  }, [onMessage]);

  const subscribe = useCallback(() => {
    const topics = Array.isArray(topic) ? topic : [topic];
    const url = new URL(MERCURE_URL);

    topics.forEach((t) => {
      url.searchParams.append('topic', t);
    });

    const eventSource = new EventSource(url.toString());
    eventSourceRef.current = eventSource;

    eventSource.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as MercureMessage<T>;
        onMessageRef.current(data);
      } catch (error) {
        console.error('Failed to parse Mercure message:', error);
      }
    };

    eventSource.onerror = (error) => {
      console.error('Mercure connection error:', error);
      eventSource.close();

      // Reconnect after 3 seconds
      setTimeout(() => {
        subscribe();
      }, 3000);
    };

    return eventSource;
  }, [topic]);

  useEffect(() => {
    const eventSource = subscribe();

    return () => {
      eventSource.close();
    };
  }, [subscribe]);

  const unsubscribe = useCallback(() => {
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
      eventSourceRef.current = null;
    }
  }, []);

  return { unsubscribe };
}
