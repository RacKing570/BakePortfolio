import org.teavm.jso.JSExport;

public class WebBoard {
    private static final Board board = new Board();
    public static void main(String[] args) {}
    @JSExport public static void reset() { board.initializeBoard(); }
    @JSExport public static String turn() { return String.valueOf(board.getTurn()); }
    @JSExport public static String winner() { return String.valueOf(board.getWinner()); }
    @JSExport public static boolean check() { return board.isInCheck(board.getTurn()); }
    @JSExport public static String piece(String square) {
        Piece p = board.getPiece(board.readPos(square));
        return p == null ? "" : p.getColor() + p.getType();
    }
    @JSExport public static boolean canMove(String from, String to) {
        return board.canMove(board.readPos(from), board.readPos(to));
    }
    @JSExport public static boolean move(String from, String to, String choice) {
        return board.movePiece(from, to, choice.charAt(0));
    }
}
