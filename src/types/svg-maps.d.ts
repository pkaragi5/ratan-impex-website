declare module 'svg-maps__common' {
  export interface Location {
    path: string;
    id: string;
    name?: string;
  }

  export interface Map {
    viewBox: string;
    locations: Location[];
    label?: string;
  }
}
