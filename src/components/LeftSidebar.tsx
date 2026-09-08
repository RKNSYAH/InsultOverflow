import type { ReactNode } from "react";
import { Link, useLocation } from "react-router";

const icons = {
    home: "M10 2 1 9h2v9h5v-6h4v6h5V9h2L10 2Z",
    questions: "M10 1a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm6.9 8h-3a17 17 0 0 0-1-5.4A7 7 0 0 1 16.9 9ZM10 3c.8 1 1.6 3.1 1.9 6H8.1C8.4 6.1 9.2 4 10 3ZM7.1 3.6A17 17 0 0 0 6.1 9h-3a7 7 0 0 1 4-5.4ZM3.1 11h3a17 17 0 0 0 1 5.4 7 7 0 0 1-4-5.4ZM10 17c-.8-1-1.6-3.1-1.9-6h3.8c-.3 2.9-1.1 5-1.9 6Zm2.9-.6a17 17 0 0 0 1-5.4h3a7 7 0 0 1-4 5.4Z",
} as const;

function Icon({ name }: { name: keyof typeof icons }) {
    return <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d={icons[name]} /></svg>;
}

function NavItem({ label, href, icon, active = false }: {
    label: string;
    href: string;
    icon?: keyof typeof icons;
    active?: boolean;
}) {
    const className = `mr-1 flex min-h-8.5 items-center gap-1 rounded-l-sm py-1.75 pr-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary [&_svg]:flex-none ${icon ? "pl-2" : "pl-8"} ${active ? "bg-surface-soft font-bold text-ink-strong [&_svg]:text-ink-strong" : "border-r-transparent hover:bg-surface-muted hover:text-ink-strong [&_svg]:text-ink-subtle"}`;
    const content = <>{icon && <Icon name={icon} />}<span>{label}</span></>;
    return (
        <li>
            {href.startsWith("http")
                ? <a className={className} href={href}>{content}</a>
                : <Link className={className} to={href} aria-current={active ? "page" : undefined}>{content}</Link>}
        </li>
    );
}

function NavGroup({ label, children }: { label?: string; children: ReactNode }) {
    return (
        <div className="not-first:mt-4">
            {label && <h2 className="mb-1 ml-2 text-[11px] font-normal uppercase text-ink-subtle">{label}</h2>}
            <ul>{children}</ul>
        </div>
    );
}

export default function LeftSidebar() {
    const { pathname } = useLocation();
    return (
        <nav className="-mr-px border-r border-border pt-6 text-[13px] text-ink-muted [@media(max-width:640px)]:hidden" aria-label="Primary navigation">
            <NavGroup>
                <NavItem label="Home" href="/" icon="home" active={pathname === "/"} />
                <NavItem label="Questions" href="/" icon="questions" active={/^\/questions\/(?!ask$)/.test(pathname)} />
                <NavItem label="Ask question" href="/questions/ask" active={pathname === "/questions/ask"} />
                <NavItem label="Tags" href="https://stackoverflow.com/tags" />
                <NavItem label="History" href="/history" active={pathname === "/history"} />
            </NavGroup>
        </nav>
    );
}
