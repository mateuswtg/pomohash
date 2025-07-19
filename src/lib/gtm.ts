declare global {
  interface Window {
    dataLayer: any[];
  }
}

interface GTMEvent {
  event: string;
  event_name: string;
  [key: string]: any;
}

export const pushToDataLayer = (event: Omit<GTMEvent, 'event'>) => {
  const gtmEvent = {
    event: 'custom_event',
    ...event,
  };

  if (window.dataLayer) {
    window.dataLayer.push(gtmEvent);
  } else {
    console.warn('GTM dataLayer not found.');
  }
};