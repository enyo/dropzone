import { Dropzone } from "../../src/dropzone";

describe("Preview template elements", function () {
  it("should skip leading comments when creating an element", function () {
    const element = Dropzone.createElement(
      '<!-- template start --> \n <!-- component --> <div class="preview"><span>content</span></div>',
    );
    expect(element.tagName).toBe("DIV");
    expect(element.querySelector("span").textContent).toBe("content");
  });

  it("should skip leading whitespace when creating an element", function () {
    const element = Dropzone.createElement(' \n\t<div class="preview"></div>');
    expect(element.tagName).toBe("DIV");
  });

  it("should still return only the first element", function () {
    const element = Dropzone.createElement("<div>first</div><span>second</span>");
    expect(element.tagName).toBe("DIV");
    expect(element.textContent).toBe("first");
  });

  it("should preserve the empty-input result", function () {
    expect(Dropzone.createElement("")).toBeUndefined();
  });

  describe("adding files", function () {
    let element;
    let dropzone;

    beforeEach(function () {
      element = document.createElement("div");
      document.body.appendChild(element);
    });

    afterEach(function () {
      if (dropzone) {
        dropzone.removeAllFiles(true);
        dropzone.destroy();
      }
      element.remove();
    });

    it("should render and remove a file with comments before the preview", function () {
      dropzone = new Dropzone(element, {
        url: "/upload",
        autoProcessQueue: false,
        createImageThumbnails: false,
        previewTemplate:
          '<!-- template start --><div class="dz-preview"><span data-dz-name></span></div><!-- template end -->',
      });
      const file = new File(["contents"], "example.txt", { type: "text/plain" });

      expect(() => dropzone.addFile(file)).not.toThrow();
      expect(file.previewElement.tagName).toBe("DIV");
      expect(file.previewElement.querySelector("[data-dz-name]").textContent).toBe("example.txt");
      expect(element.contains(file.previewElement)).toBe(true);
      expect(dropzone.getQueuedFiles()).toEqual([file]);

      const preview = file.previewElement;
      dropzone.removeFile(file);
      expect(element.contains(preview)).toBe(false);
      expect(dropzone.files).toEqual([]);
    });

    it("should preserve comments inside an ordinary preview", function () {
      dropzone = new Dropzone(element, {
        url: "/upload",
        autoProcessQueue: false,
        createImageThumbnails: false,
        previewTemplate:
          '<div class="dz-preview"><!-- keep this --><span data-dz-name></span></div>',
      });
      const file = new File(["contents"], "ordinary.txt", { type: "text/plain" });

      dropzone.addFile(file);
      expect(file.previewElement.firstChild.nodeType).toBe(Node.COMMENT_NODE);
      expect(file.previewElement.firstChild.textContent).toBe(" keep this ");
      expect(file.previewElement.querySelector("[data-dz-name]").textContent).toBe("ordinary.txt");
      expect(dropzone.getQueuedFiles()).toEqual([file]);
    });
  });
});
