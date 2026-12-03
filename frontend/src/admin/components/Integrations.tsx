import { useMutation, useQuery } from "@tanstack/react-query";
import { CheckCircle2, CircleAlert, Cloud, Database, Loader2, Mail, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import { Panel, Spinner } from "./ui";

type Status = {
  database: { mode: "local" | "external"; ok: boolean };
  cloudinary: { configured: boolean; ok: boolean };
  email: { configured: boolean; notify: string };
};

function Row({ icon: Icon, name, good, status, help, children }: { icon: LucideIcon; name: string; good: boolean; status: string; help: string; children?: React.ReactNode }) {
  return (
    <li className="flex flex-wrap items-start gap-4 py-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10"><Icon className="h-5 w-5 text-primary" /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className="font-medium">{name}</span>
          <span className={cn("inline-flex items-center gap-1 text-sm", good ? "text-emerald-700" : "text-amber-700")}>
            {good ? <CheckCircle2 className="h-4 w-4" /> : <CircleAlert className="h-4 w-4" />} {status}
          </span>
        </div>
        <p className="mt-0.5 text-sm text-muted-foreground">{help}</p>
      </div>
      {children}
    </li>
  );
}

export function Integrations() {
  const { data, error } = useQuery({ queryKey: ["admin", "integrations"], queryFn: () => api<Status>("/admin/integrations"), retry: false });
  const test = useMutation({
    mutationFn: () => api("/admin/integrations/test-email", { method: "POST" }),
    onSuccess: () => toast.success("Test email sent"),
    onError: (e: Error) => toast.error(e.message),
  });

  return (
    <Panel className="p-6">
      <h2 className="font-semibold">Connections</h2>
      <p className="text-xs text-muted-foreground">Keys are set in backend/.env and are never shown here. Restart the backend after changing them.</p>
      {error ? (
        <p className="mt-4 text-sm text-muted-foreground">{error.message}</p>
      ) : !data ? (
        <div className="grid h-32 place-items-center"><Spinner /></div>
      ) : (
        <ul className="mt-2 divide-y divide-black/5">
          <Row
            icon={Database}
            name="Database"
            good={data.database.ok && data.database.mode === "external"}
            status={!data.database.ok ? "Not connected" : data.database.mode === "external" ? "Connected" : "Built-in, for development only"}
            help={data.database.mode === "external" ? "Using your MongoDB." : "Set USE_LOCAL_DB=false and MONGO_URI before going live."}
          />
          <Row
            icon={Cloud}
            name="Cloudinary"
            good={data.cloudinary.ok}
            status={!data.cloudinary.configured ? "Not set up" : data.cloudinary.ok ? "Connected" : "Keys rejected"}
            help={data.cloudinary.ok ? "New images upload to Cloudinary." : "Add the three CLOUDINARY values. Until then, images save on this server."}
          />
          <Row
            icon={Mail}
            name="Email alerts"
            good={data.email.configured}
            status={data.email.configured ? "Set up" : "Not set up"}
            help={data.email.configured ? `New enquiries are sent to ${data.email.notify}.` : "Add the SMTP values to get an email for every enquiry."}
          >
            {data.email.configured && (
              <button type="button" className="btn-glass py-2 text-sm" disabled={test.isPending} onClick={() => test.mutate()}>
                {test.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Send test
              </button>
            )}
          </Row>
        </ul>
      )}
    </Panel>
  );
}
