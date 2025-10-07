// lib/checkUser.js
import { currentUser } from "@clerk/nextjs/server";
import { db } from "@/lib/prisma"; // We'll use the 'db' export from our prisma.js

export const checkUser = async () => {
  const user = await currentUser();

  if (!user) {
    return null;
  }

  // Check if the user is already in our database
  const loggedInUser = await db.user.findUnique({
    where: {
      clerkUserId: user.id,
    },
  });

  // If they are, return their data
  if (loggedInUser) {
    return loggedInUser;
  }

  // If they are not, create a new user in our database
  const newUser = await db.user.create({
    data: {
      clerkUserId: user.id,
      name: `${user.firstName} ${user.lastName}`,
      imageUrl: user.imageUrl,
      email: user.emailAddresses[0].emailAddress,
    },
  });

  return newUser;
};