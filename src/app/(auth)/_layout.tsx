import { router, Stack } from 'expo-router';
import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';

export default function AuthLayout() {
  const { user, hydrated } = useApp();

  useEffect(() => {
    if (hydrated && user) {
      router.replace('/');
    }
  }, [hydrated, user]);

  return <Stack screenOptions={{ headerShown: false }} />;
}
