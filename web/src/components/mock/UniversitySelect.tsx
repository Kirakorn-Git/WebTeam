import { useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { universities } from "@/data/universities";
import { cn } from "@/lib/utils";

export function UniversitySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" className="w-full justify-between font-normal">
          <span className="truncate">{value || "เลือกสถาบัน..."}</span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command
          filter={(itemValue, search) => {
            const u = universities.find((x) => x.university === itemValue);
            const hay = `${u?.university ?? ""} ${u?.thCode ?? ""} ${u?.enCode ?? ""}`.toLowerCase();
            return hay.includes(search.toLowerCase()) ? 1 : 0;
          }}
        >
          <CommandInput placeholder="ค้นหาสถาบัน..." />
          <CommandList>
            <CommandEmpty>ไม่พบสถาบัน</CommandEmpty>
            <CommandGroup>
              {universities.map((u) => (
                <CommandItem
                  key={u.university}
                  value={u.university}
                  onSelect={(v) => { onChange(v); setOpen(false); }}
                >
                  <Check className={cn("mr-2 h-4 w-4", value === u.university ? "opacity-100" : "opacity-0")} />
                  <div className="flex-1">
                    <div className="text-sm">{u.university}</div>
                    {(u.thCode || u.enCode) && (
                      <div className="text-xs text-muted-foreground">{[u.thCode, u.enCode].filter(Boolean).join(" · ")}</div>
                    )}
                  </div>
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
