import { User as FirebaseUser } from "firebase/auth";
import { User } from "../data";

export function mapFirebaseUserToUser(fbUser: FirebaseUser): User {
  return {
    id: fbUser.uid,
    displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Anonymous',
    email: fbUser.email || '',
    photoUrl: fbUser.photoURL || `https://placehold.co/100x100.png?text=${fbUser.displayName?.charAt(0) || 'A'}`,
    displayName_lowercase: (fbUser.displayName || fbUser.email?.split('@')[0] || 'Anonymous').toLowerCase(),
  };
}