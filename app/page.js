import Hero from "@/components/Hero";
import { statsData, featuresData, testimonialsData } from "@/data/landing";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function Home() {
  return (
    <>
      {/* Hero Section */}
      <Hero />

      {/* Stats Section */}
      <section className="py-20 bg-blue-50 dark:bg-slate-900">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {statsData.map((stat, index) => (
              <div key={index}>
                <h3 className="text-4xl font-bold text-blue-600 dark:text-blue-400">{stat.value}</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">
            Everything You Need to <span className="gradient-title">Manage Your Finances</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuresData.map((feature, index) => (
              <Card key={index}>
                <CardHeader className="flex flex-row items-center gap-4">
                  <feature.icon className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                  <CardTitle>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-300">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      
      {/* Testimonials Section */}
      <section className="py-20 bg-gray-50 dark:bg-slate-900">
        <div className="container mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-12">What Our Users Say</h2>
          <div className="grid lg:grid-cols-3 gap-8">
            {testimonialsData.map((testimonial, index) => (
              <Card key={index} className="flex flex-col">
                <CardContent className="pt-6 flex-grow">
                  {/* THIS IS THE FIX: Using curly quotes instead of straight quotes */}
                  <p className="text-gray-600 dark:text-gray-300 italic">“{testimonial.quote}”</p>
                </CardContent>
                <CardHeader className="flex flex-row items-center gap-4 mt-auto">
                    <Image src={testimonial.image} alt={testimonial.name} width={48} height={48} className="rounded-full" />
                    <div>
                        <CardTitle className="text-base">{testimonial.name}</CardTitle>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</p>
                    </div>
                </CardHeader>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-blue-600 text-white">
          <div className="container mx-auto px-4 text-center">
              <h2 className="text-4xl font-bold mb-4">Ready to Take Control of Your Finances?</h2>
              <p className="max-w-2xl mx-auto mb-8 text-blue-100">Join thousands of users who are already managing their finances smarter with Wealth.</p>
              <Link href="/dashboard">
                <Button size="lg" variant="secondary" className="animate-bounce">
                    Start Your Free Trial
                </Button>
              </Link>
          </div>
      </section>
    </>
  );
}
