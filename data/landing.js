// data/landing.js
import { BarChart, Layout, Scan, Wallet, ShieldCheck, PieChart } from 'lucide-react';

export const statsData = [
  { value: '10,000+', label: 'Active Users' },
  { value: '25M+', label: 'Transactions Tracked' },
  { value: '99.8%', label: 'Uptime' },
  { value: '24/7', label: 'Support' },
];

export const featuresData = [
  {
    icon: Layout,
    title: 'Advanced Analytics',
    description: 'Gain deep insights into your spending patterns with our advanced analytics and custom reports.',
  },
  {
    icon: Scan,
    title: 'Smart Receipt Scanner',
    description: 'Automatically digitize your receipts with our AI-powered scanner. No more manual data entry.',
  },
  {
    icon: Wallet,
    title: 'Budget Planning',
    description: 'Set monthly budgets for different categories and get alerts before you overspend.',
  },
  {
    icon: ShieldCheck,
    title: 'Bank-Level Security',
    description: 'Your financial data is encrypted and protected with the highest security standards.',
  },
  {
    icon: BarChart,
    title: 'Interactive Charts',
    description: 'Visualize your financial health with beautiful, interactive charts and graphs.',
  },
  {
    icon: PieChart,
    title: 'Expense Categorization',
    description: 'Our AI automatically categorizes your transactions, saving you time and effort.',
  },
];

export const testimonialsData = [
    {
      name: 'Sarah J.',
      role: 'Freelance Designer',
      quote: "Wealth has transformed how I manage my finances. The AI receipt scanner is a game-changer!",
      image: 'https://randomuser.me/api/portraits/women/44.jpg',
    },
    {
      name: 'Michael B.',
      role: 'Small Business Owner',
      quote: "The analytics are incredibly insightful. I've been able to cut down my business expenses by 15% thanks to this app.",
      image: 'https://randomuser.me/api/portraits/men/56.jpg',
    },
    {
      name: 'Emily R.',
      role: 'Marketing Manager',
      quote: "I love the budgeting feature. The alerts have saved me from overspending multiple times. Highly recommended!",
      image: 'https://randomuser.me/api/portraits/women/68.jpg',
    },
  ];