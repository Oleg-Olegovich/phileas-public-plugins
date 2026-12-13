import android.content.Context;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

// Add the package declaration used by your app. To enable native file writes,
// run this statement inside MainActivity after the WebView is initialized:
// myWebView.addJavascriptInterface(new Phileas_FileManager_WebInterface(this), "Android");
public class Phileas_FileManager_WebInterface {
    private final Context context;

    public Phileas_FileManager_WebInterface(Context context) {
        this.context = context.getApplicationContext();
    }

    @JavascriptInterface
    public void saveBase64File(String relativePath, String base64Data) {
        try {
            byte[] decodedBytes = Base64.decode(base64Data, Base64.DEFAULT);
            File root = context.getFilesDir().getCanonicalFile();
            File path = new File(root, relativePath).getCanonicalFile();
            if (!path.getPath().startsWith(root.getPath() + File.separator)) {
                throw new IOException("Path must stay inside the app's files directory.");
            }
            path.getParentFile().mkdirs();

            try (FileOutputStream stream = new FileOutputStream(path)) {
                stream.write(decodedBytes);
            }

            System.out.println("File saved: " + path.getAbsolutePath());
        } catch (IOException e) {
            e.printStackTrace();
        }
    }
}
