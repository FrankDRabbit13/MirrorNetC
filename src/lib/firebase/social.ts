import { collection, doc, getDoc, getDocs, query, where, updateDoc, arrayUnion, arrayRemove, writeBatch, addDoc, serverTimestamp, Timestamp, limit } from "firebase/firestore";
import { db } from "./index";
import { Circle, User, Rating, TraitScore, defaultCircles } from "../data";

export async function getCirclesForUser(userId: string): Promise<Circle[]> {
  const circlesCol = collection(db, 'circles');
  const q = query(circlesCol, where('ownerId', '==', userId));
  const querySnapshot = await getDocs(q);
  const circles: Circle[] = [];

  for (const docSnap of querySnapshot.docs) {
    const circleData = docSnap.data() as Omit<Circle, 'id' | 'members' | 'traits'> & { traits: {name: string}[] };
    
    const memberIds = circleData.memberIds || [];
    
    const memberDocs = await Promise.all(
      memberIds.map(id => getDoc(doc(db, 'users', id)))
    );
    const members = memberDocs
      .filter(doc => doc.exists())
      .map(doc => ({id: doc.id, ...doc.data()} as User));
    
    const isPrivacyProtectedCircle = ["Work", "Friends", "General"].includes(circleData.name);
    const hasEnoughMembers = memberIds.length >= 4;

    let receivedRatings: Record<string, number>[] = [];
    if (!isPrivacyProtectedCircle || hasEnoughMembers) {
      const ratingsQuery = query(
        collection(db, "ratings"),
        where("circleName", "==", circleData.name),
        where("toUserId", "==", userId)
      );
      const ratingsSnapshot = await getDocs(ratingsQuery);
      
      receivedRatings = ratingsSnapshot.docs.map(d => d.data().ratings as Record<string, number>);
    }

    const userTraitScores: TraitScore[] = circleData.traits.map(trait => {
      if (isPrivacyProtectedCircle && !hasEnoughMembers) {
        return {
          name: trait.name,
          averageScore: 0
        };
      }
      const scoresForTrait = receivedRatings
        .map(r => r[trait.name])
        .filter(score => typeof score === 'number');
      
      const averageScore = scoresForTrait.length > 0
        ? scoresForTrait.reduce((sum, score) => sum + score, 0) / scoresForTrait.length
        : 0;
      
      return {
        name: trait.name,
        averageScore: parseFloat(averageScore.toFixed(1))
      };
    });

    circles.push({
      id: docSnap.id,
      ownerId: circleData.ownerId,
      name: circleData.name,
      memberIds: memberIds,
      members: members,
      traits: userTraitScores,
    } as Circle);
  }
  return circles;
}

export async function getCircleById(id: string, currentUserId: string): Promise<Circle | null> {
  const circleDocRef = doc(db, 'circles', id);
  const docSnap = await getDoc(circleDocRef);

  if (!docSnap.exists()) {
    return null;
  }

  const circleData = docSnap.data() as Omit<Circle, 'id' | 'members' | 'historicalRatings' | 'myRatings'>;
  
  if (circleData.ownerId !== currentUserId) {
    return null;
  }

  const members = (await Promise.all(
    circleData.memberIds.map(id => getUserById(id))
  )).filter((m): m is User => m !== null);

  const ratingsQuery = query(
    collection(db, "ratings"),
    where("circleName", "==", circleData.name),
    where("toUserId", "==", currentUserId)
  );
  const ratingsSnapshot = await getDocs(ratingsQuery);
  const ratings = ratingsSnapshot.docs.map(d => d.data() as Rating);

  const ratingsByMonth: { [key: string]: number[] } = {};
  ratings.forEach(rating => {
    const month = rating.createdAt.toDate().toISOString().slice(0, 7); // YYYY-MM
    if (!ratingsByMonth[month]) {
      ratingsByMonth[month] = [];
    }
    const scores = Object.values(rating.ratings);
    const avgRating = scores.reduce((a, b) => a + b, 0) / scores.length;
    ratingsByMonth[month].push(avgRating);
  });

  const historicalRatings = Object.keys(ratingsByMonth).map(month => {
    const scores = ratingsByMonth[month];
    const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    return {
      date: new Date(month + "-02"), // Use day 2 to avoid timezone issues
      averageScore: parseFloat(averageScore.toFixed(1)),
    };
  }).sort((a,b) => a.date.getTime() - b.date.getTime());

  const myRatingsQuery = query(
    collection(db, "ratings"),
    where("circleName", "==", circleData.name),
    where("fromUserId", "==", currentUserId)
  );
  const myRatingsSnapshot = await getDocs(myRatingsQuery);
  const myRatings: Record<string, Timestamp | null> = {};
  myRatingsSnapshot.docs.forEach(doc => {
    const ratingData = doc.data() as Rating;
    const ratingTimestamp = ratingData.updatedAt || ratingData.createdAt;
    myRatings[ratingData.toUserId] = ratingTimestamp;
  });

  return {
    id: docSnap.id,
    ...circleData,
    members,
    historicalRatings,
    myRatings
  } as Circle;
}

export async function getUserById(id: string): Promise<User | null> {
  if (!id) return null;
  const userDocRef = doc(db, 'users', id);
  const docSnap = await getDoc(userDocRef);

  if (docSnap.exists()) {
    const user = { id: docSnap.id, ...docSnap.data() } as User;
    if (user.displayName && !user.displayName_lowercase) {
      await updateDoc(userDocRef, { displayName_lowercase: user.displayName.toLowerCase() });
      user.displayName_lowercase = user.displayName.toLowerCase();
    }
    return user;
  } else {
    return null;
  }
}

export async function createNewUserData(user: User): Promise<void> {
  const batch = writeBatch(db);
  
  // 1. Set the user document
  const userDocRef = doc(db, 'users', user.id);
  batch.set(userDocRef, {
    ...user,
    displayName_lowercase: user.displayName.toLowerCase(),
    createdAt: serverTimestamp(),
    isPremium: false,
    revealTokens: 0,
  });

  // 2. Set up default circles
  const circlesCol = collection(db, 'circles');
  defaultCircles.forEach((circleData) => {
    const newCircleRef = doc(circlesCol);
    const dataWithOwner = {
      ...circleData,
      ownerId: user.id,
      memberIds: [user.id]
    };
    batch.set(newCircleRef, dataWithOwner);
  });

  await batch.commit();
}

export async function addUserToCircle(circleId: string, userId: string): Promise<void> {
  const circleDocRef = doc(db, 'circles', circleId);
  await updateDoc(circleDocRef, {
    memberIds: arrayUnion(userId)
  });
}

export async function removeUserFromCircle(currentUserId: string, userIdToRemove: string, circleId: string): Promise<void> {
  const batch = writeBatch(db);

  // 1. Get the circle to find its name
  const circleRef = doc(db, 'circles', circleId);
  const circleSnap = await getDoc(circleRef);
  if (!circleSnap.exists()) throw new Error("Circle not found.");
  const circleData = circleSnap.data() as Circle;

  // 2. Remove the user from the circle's member list
  batch.update(circleRef, { memberIds: arrayRemove(userIdToRemove) });

  // 3. Delete ratings between these users for this circle
  const ratingsQuery1 = query(
    collection(db, 'ratings'),
    where('fromUserId', '==', currentUserId),
    where('toUserId', '==', userIdToRemove),
    where('circleName', '==', circleData.name)
  );
  const ratingsSnapshot1 = await getDocs(ratingsQuery1);
  ratingsSnapshot1.docs.forEach(doc => batch.delete(doc.ref));

  const ratingsQuery2 = query(
    collection(db, 'ratings'),
    where('fromUserId', '==', userIdToRemove),
    where('toUserId', '==', currentUserId),
    where('circleName', '==', circleData.name)
  );
  const ratingsSnapshot2 = await getDocs(ratingsQuery2);
  ratingsSnapshot2.docs.forEach(doc => batch.delete(doc.ref));

  await batch.commit();
}

export async function submitRating(rating: Omit<Rating, 'id' | 'createdAt' | 'updatedAt'>): Promise<void> {
  await addDoc(collection(db, "ratings"), {
    ...rating,
    createdAt: serverTimestamp(),
  });
}

export async function searchUsers(searchText: string, currentUserId: string): Promise<User[]> {
  const lowercasedSearchText = searchText.trim().toLowerCase();
  if (lowercasedSearchText.length < 1) return [];

  const usersRef = collection(db, "users");
  const q = query(
    usersRef,
    where('displayName_lowercase', '>=', lowercasedSearchText),
    where('displayName_lowercase', '<=', lowercasedSearchText + '\uf8ff'),
    limit(10)
  );
  
  const querySnapshot = await getDocs(q);
  const users = querySnapshot.docs
    .map(doc => ({ id: doc.id, ...doc.data() } as User))
    .filter(user => user.id !== currentUserId);

  return users;
}