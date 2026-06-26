import { Sidebar } from "@/components/custom-components/navigation/sidebar";

export default function dashboard () {
    return(
        <div className="bg-[#121214] flex">
            {/* Sidebar */}
            <Sidebar></Sidebar>
            {/* Main Content */}
        </div>
    )
}