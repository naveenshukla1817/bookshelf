import { getAllBooks } from "@/lib/books";
import { BookshelfClient } from "@/components/BookshelfClient";
export default function HomePage() {
  return <BookshelfClient books={getAllBooks()} />;
}
