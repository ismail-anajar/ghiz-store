"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { contactSchema, type ContactInput } from "@/lib/validations/contact";

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactInput>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = async (values: ContactInput) => {
    // Simulated delivery until an email provider is wired up.
    await new Promise((resolve) => setTimeout(resolve, 900));
    setSubmitted(true);
    reset();
    toast.success("Message received", {
      description: `We'll reply to ${values.email} within one business day.`,
    });
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-foreground bg-panel px-6 py-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-md border border-foreground bg-primary text-primary-foreground">
          <CheckCircle2 className="size-7" />
        </span>
        <h2 className="mt-5 text-xl font-extrabold">Message received</h2>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-panel-foreground">
          Thanks for writing to us. A support specialist will review your inquiry and reply
          within one business day.
        </p>
        <Button
          type="button"
          variant="outline"
          className="mt-6 rounded-lg px-5"
          onClick={() => setSubmitted(false)}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-foreground bg-panel p-6 sm:p-8">
      <h2 className="text-lg font-extrabold tracking-tight">Send us a message</h2>
      <p className="mt-1 text-sm text-panel-foreground">
        Tell us what you need and we&apos;ll route it to the right team.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field data-invalid={!!errors.name}>
            <FieldLabel htmlFor="contact-name">Your name</FieldLabel>
            <Input
              id="contact-name"
              autoComplete="name"
              placeholder="John Doe"
              className="h-11"
              aria-invalid={!!errors.name}
              {...register("name")}
            />
            <FieldError>{errors.name?.message}</FieldError>
          </Field>

          <Field data-invalid={!!errors.email}>
            <FieldLabel htmlFor="contact-email">Email address</FieldLabel>
            <Input
              id="contact-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="h-11"
              aria-invalid={!!errors.email}
              {...register("email")}
            />
            <FieldError>{errors.email?.message}</FieldError>
          </Field>
        </div>

        <Field data-invalid={!!errors.subject}>
          <FieldLabel htmlFor="contact-subject">Subject</FieldLabel>
          <Input
            id="contact-subject"
            placeholder="e.g. Question about my order"
            className="h-11"
            aria-invalid={!!errors.subject}
            {...register("subject")}
          />
          <FieldError>{errors.subject?.message}</FieldError>
        </Field>

        <Field data-invalid={!!errors.message}>
          <FieldLabel htmlFor="contact-message">Message</FieldLabel>
          <Textarea
            id="contact-message"
            rows={6}
            placeholder="Include your order number and any details that help us assist you."
            className="min-h-32 resize-y"
            aria-invalid={!!errors.message}
            {...register("message")}
          />
          <FieldDescription>
            Please don&apos;t include full card numbers or passwords.
          </FieldDescription>
          <FieldError>{errors.message?.message}</FieldError>
        </Field>

        <div className="flex flex-col gap-3 border-t border-foreground/15 pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-panel-foreground">
            We usually reply within one business day.
          </p>
          <Button
            type="submit"
            size="lg"
            className="h-11 rounded-lg px-5"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin" /> Sending…
              </>
            ) : (
              <>
                <Send /> Send message
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}