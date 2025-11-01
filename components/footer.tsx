import Link from "next/link"
import { FileText } from "lucide-react"

export default function Footer() {
  return (
    <footer className="bg-slate-100 py-12 border-t">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <FileText className="h-6 w-6" />
              <span className="font-bold text-xl">PaperScope</span>
            </div>
            <p className="text-muted-foreground">Analyze papers with precision and insight</p>
          </div>

          <div>
            <h3 className="font-medium mb-4">Quick Links</h3>
            <div className="grid grid-cols-2 gap-2">
              <Link href="/" className="text-muted-foreground hover:text-primary">
                Home
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                Working
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                About Us
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                Feedback
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                Terms of Service
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary">
                Privacy Policy
              </Link>
            </div>
          </div>

          <div>
            <h3 className="font-medium mb-4">Contact Us</h3>
            <div className="space-y-2">
              <p className="text-muted-foreground">support@paperscope.com</p>
              <p className="text-muted-foreground">@paperscope</p>
              <p className="text-muted-foreground">github.com/paperscope</p>
            </div>
          </div>
        </div>

        <div className="mt-12 text-center text-sm text-muted-foreground">© 2025 PaperScope. All rights reserved.</div>
      </div>
    </footer>
  )
}

