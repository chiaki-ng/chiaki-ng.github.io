interface Device {
  matches: RegExp;
  platform: string;
}

const devices: Device[] = [
  { matches: /iPhone|iPad|Macintosh/, platform: 'apple' },
  { matches: /Windows NT/, platform: 'windows' },
  { matches: /^(?!.*Android).*Linux/, platform: 'linux' },
];

export class DeviceSuggestion {
  readonly platform: string | undefined;

  constructor({ userAgent }: Pick<Navigator, 'userAgent'>) {
    this.platform = devices.find(({ matches }) => matches.test(userAgent))?.platform;
  }
}
