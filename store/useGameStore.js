import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useGameStore = create(
  persist(
    (set, get) => ({
      // 1. بيانات اللاعب
      credits: 150000, // رصيد البداية
      ownedCars: ['hyundai_elantra_hd'], // العربيات المملوكة
      activeCar: 'hyundai_elantra_hd', // العربية الحالية
      
      // 2. نظام البنزين
      fuel: 100, 
      
      // 3. المكافآت اليومية
      lastLoginDate: null,
      loginStreak: 0,

      // 4. إعدادات اللعبة (جرافيك، تحكم، صوت)
      settings: {
        graphicsQuality: 'Extreme', // Very Low, Low, Medium, High, Ultra, Extreme
        shadows: true,
        controlsType: 'steering_wheel', // steering_wheel, buttons, tilt
        masterVolume: 1.0,
        engineVolume: 1.0,
        musicVolume: 0.5,
      },

      // 5. تعديلات العربيات (Customization)
      carUpgrades: {
        'hyundai_elantra_hd': {
          color: '#ffffff',
          engineLevel: 1,
          turbo: false,
        }
      },

      // ==========================================
      // الأوامر (Actions) اللي بتشغل زراير اللعبة
      // ==========================================

      // شراء عربية جديدة
      buyCar: (carId, price) => set((state) => {
        if (state.credits >= price && !state.ownedCars.includes(carId)) {
          return {
            credits: state.credits - price,
            ownedCars: [...state.ownedCars, carId],
            carUpgrades: {
              ...state.carUpgrades,
              [carId]: { color: '#ffffff', engineLevel: 1, turbo: false }
            }
          };
        }
        return state;
      }),

      // اختيار عربية للعب
      setActiveCar: (carId) => set((state) => {
        if (state.ownedCars.includes(carId)) {
          return { activeCar: carId };
        }
        return state;
      }),

      // استهلاك البنزين
      consumeFuel: (amount) => set((state) => ({
        fuel: Math.max(0, state.fuel - amount)
      })),

      // تفويل العربية من البنزينة
      refuel: (cost) => set((state) => {
        if (state.credits >= cost && state.fuel < 100) {
          return { credits: state.credits - cost, fuel: 100 };
        }
        return state;
      }),

      // تعديل لون العربية
      changeCarColor: (carId, newColor) => set((state) => ({
        carUpgrades: {
          ...state.carUpgrades,
          [carId]: { ...state.carUpgrades[carId], color: newColor }
        }
      })),

      // استلام المكافأة اليومية
      claimDailyReward: () => set((state) => {
        const today = new Date().toDateString();
        if (state.lastLoginDate === today) return state; // أخدها النهاردة خلاص

        const newStreak = state.loginStreak + 1;
        let reward = 1000; // يوم 1
        if (newStreak === 2) reward = 2000;
        if (newStreak === 3) reward = 3500;
        if (newStreak === 4) reward = 5000;
        if (newStreak === 5) reward = 7500;
        if (newStreak === 6) reward = 10000;
        if (newStreak >= 7) reward = 50000; // بدل العربية المجانية مؤقتاً لحد ما تتضاف

        return {
          credits: state.credits + reward,
          loginStreak: newStreak > 7 ? 1 : newStreak,
          lastLoginDate: today
        };
      }),

      // حفظ الإعدادات
      updateSettings: (newSettings) => set((state) => ({
        settings: { ...state.settings, ...newSettings }
      })),

    }),
    {
      name: 'dream-car-save-data', // الاسم اللي هيتحفظ بيه في التليفون أو المتصفح
    }
  )
);
