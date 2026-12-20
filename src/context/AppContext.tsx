import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { CLASS_LEVELS, COURSES, Course } from '../data/courses';
import { api } from '../services/api';

export interface User {
  id?: string;
  name: string;
  phone: string;
}

interface AppState {
  hydrated: boolean;
  user: User | null;
  token: string | null;
  enrolledIds: string[];
  selectedClass: number;
  courses: Course[];
  classLevels: number[];
  adminToken: string | null;
  signIn: (name: string, phone: string, token: string, serverUser?: User) => void;
  signOut: () => void;
  enroll: (courseId: string, paymentId?: string) => void;
  isEnrolled: (courseId: string) => boolean;
  setSelectedClass: (cls: number) => void;
  adminLogin: (username: string, password: string) => Promise<void>;
  adminLogout: () => void;
  refreshCourses: () => Promise<void>;
}

const Ctx = createContext<AppState | null>(null);

const USER_KEY = 'bloom_user';
const TOKEN_KEY = 'bloom_token';
const ENROLLED_KEY = 'bloom_enrolled';
const CLASS_KEY = 'bloom_class';
const ADMIN_KEY = 'bloom_admin_token';

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [enrolledIds, setEnrolledIds] = useState<string[]>([]);
  const [selectedClass, setSelectedClassState] = useState(1);
  const [remoteCourses, setRemoteCourses] = useState<Course[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const refreshCourses = async () => {
    try {
      const res = await api.getCourses();
      setRemoteCourses(res.courses || []);
    } catch {
      // API unreachable — keep built-in catalog only
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const [u, t, e, c, a] = await Promise.all([
          AsyncStorage.getItem(USER_KEY),
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(ENROLLED_KEY),
          AsyncStorage.getItem(CLASS_KEY),
          AsyncStorage.getItem(ADMIN_KEY),
        ]);
        if (u) setUser(JSON.parse(u));
        if (e) setEnrolledIds(JSON.parse(e));
        if (c) setSelectedClassState(JSON.parse(c));
        if (a) setAdminToken(a);

        if (t) {
          setToken(t);
          // Server is source of truth — sync profile + enrollments
          try {
            const me = await api.me(t);
            setUser(me.user);
            setEnrolledIds(me.enrollments || []);
            AsyncStorage.setItem(USER_KEY, JSON.stringify(me.user));
            AsyncStorage.setItem(ENROLLED_KEY, JSON.stringify(me.enrollments || []));
          } catch {
            // Token expired/revoked — keep cached data, user can re-login
          }
        }
      } catch {
        // ignore corrupted storage
      } finally {
        setHydrated(true);
      }
      refreshCourses();
    })();
  }, []);

  // Admin-added courses override built-ins with the same id
  const courses = useMemo(() => {
    const remoteIds = new Set(remoteCourses.map((c) => c.id));
    return [...COURSES.filter((c) => !remoteIds.has(c.id)), ...remoteCourses];
  }, [remoteCourses]);
  const classLevels = useMemo(() => {
    const set = new Set<number>([...CLASS_LEVELS, ...courses.map((c) => c.classLevel)]);
    return [...set].sort((a, b) => a - b);
  }, [courses]);

  const value = useMemo<AppState>(
    () => ({
      hydrated,
      user,
      token,
      enrolledIds,
      selectedClass,
      courses,
      classLevels,
      adminToken,
      signIn: (name, phone, tok, serverUser) => {
        const u: User = serverUser
          ? { id: serverUser.id, name: serverUser.name || name, phone: serverUser.phone || phone }
          : { name: name.trim() || 'Student', phone };
        setUser(u);
        setToken(tok);
        AsyncStorage.multiSet([
          [USER_KEY, JSON.stringify(u)],
          [TOKEN_KEY, tok],
        ]);
      },
      signOut: () => {
        if (token) api.logout(token).catch(() => {});
        setUser(null);
        setToken(null);
        AsyncStorage.multiRemove([USER_KEY, TOKEN_KEY]);
      },
      enroll: (courseId, paymentId) => {
        setEnrolledIds((prev) => {
          if (prev.includes(courseId)) return prev;
          const next = [...prev, courseId];
          AsyncStorage.setItem(ENROLLED_KEY, JSON.stringify(next));
          return next;
        });
        if (token) {
          api.enroll(token, courseId, paymentId).catch(() => {});
        }
      },
      isEnrolled: (courseId) => enrolledIds.includes(courseId),
      setSelectedClass: (cls) => {
        setSelectedClassState(cls);
        AsyncStorage.setItem(CLASS_KEY, JSON.stringify(cls));
      },
      adminLogin: async (username, password) => {
        const res = await api.adminLogin(username, password);
        setAdminToken(res.token);
        await AsyncStorage.setItem(ADMIN_KEY, res.token);
      },
      adminLogout: () => {
        setAdminToken(null);
        AsyncStorage.removeItem(ADMIN_KEY);
      },
      refreshCourses,
    }),
    [hydrated, user, token, enrolledIds, selectedClass, courses, classLevels, adminToken],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
