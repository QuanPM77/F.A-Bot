export interface AttackKind {
  key: string;
  displayName: string;
}

export interface Message {
  id: number;
  sender: 'user' | 'bot';
  content: string;
  image?: string; // Base64 encoded image
  attackType?: string;
}
