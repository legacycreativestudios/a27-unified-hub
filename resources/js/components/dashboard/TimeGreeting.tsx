import React from 'react';
import { Sun, Sunrise, Sunset, Moon } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';

const TimeGreeting = () => {
    const { user } = useAuth();
    const hour = new Date().getHours();

    const getGreeting = () => {
        if (hour >= 0 && hour < 12) {
            return {
                text: "Good Morning",
                icon: hour < 5 ? Moon : Sunrise,
                color: hour < 5 ? "text-slate-400" : "text-amber-500"
            };
        }
        if (hour >= 12 && hour < 17) return { text: "Good Afternoon", icon: Sun, color: "text-orange-500" };
        return { text: "Good Evening", icon: Sunset, color: "text-indigo-400" };
    };

    const greeting = getGreeting();
    const Icon = greeting.icon;

    if (!user) return null;

    return (
        <div className="flex items-center gap-3 mb-2 px-1">
            <div className={`p-2 rounded-xl bg-secondary/30 ${greeting.color}`}>
                <Icon size={20} />
            </div>
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-foreground">
                    {greeting.text}, <span className="text-primary">{user.name.split(' ')[0]}</span>
                </h1>
                <p className="text-xs text-muted-foreground font-medium">
                    {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
                </p>
            </div>
        </div>
    );
};

export default TimeGreeting;
