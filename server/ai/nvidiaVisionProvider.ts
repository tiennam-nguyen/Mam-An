import { ChatVisionProvider } from './chatVisionProvider.js';

export class NvidiaVisionProvider extends ChatVisionProvider {
  constructor(key: string, model: string, send?: typeof fetch) {
    super(
      'nvidia',
      'https://integrate.api.nvidia.com/v1/chat/completions',
      key,
      model,
      null,
      send,
    );
  }
}
