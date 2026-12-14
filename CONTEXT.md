# Shop Floor Entry

A shop-floor application where operators record production events on pages whose content is decided entirely by the server (server-driven UI).

## Language

### Pages

**Screen**:
A navigable place in the application, shown in the Navigation, whose content is described by a Page Definition.
_Avoid_: View, tab, route

---

**Navigation**:
The ordered list of Screens available to the current Customer, provided by the server.
_Avoid_: Menu, tabs, sitemap

---

**Page Definition**:
The server-provided description of everything a Screen shows: an ordered list of Blocks.
_Avoid_: Schema, layout, config, metadata, page JSON

---

**Block**:
One top-level element of a Page Definition, such as a heading or a Record Form; its Block Type decides how it is shown. Blocks do not contain other Blocks yet.
_Avoid_: Element, component, widget, node

---

**Block Type**:
The kind of a Block (e.g. heading, notice, Record Form), which decides how it is shown and which properties it accepts. New Block Types can be added.
_Avoid_: Component type, element type

---

**Data Source**:
A server endpoint, declared in a Page Definition, from which a Block or Field loads the data it needs (e.g. the products offered in a select). The Page Definition says what is shown; Data Sources supply what it is shown with.
_Avoid_: Data endpoint, feed, provider, lookup URL

---

**Value Token**:
A named placeholder in a Page Definition, such as "today", that the application replaces with a concrete value when the Screen is shown.
_Avoid_: Magic value, keyword, macro

---

### Record Forms

**Record Form**:
A Block that collects Fields and creates exactly one new Record per submission. Editing, listing and viewing existing Records are out of scope.
_Avoid_: Entry Form, form screen, page, interface

---

**Field**:
One input of a Record Form, identified by the name under which its value is submitted, and having a Field Type.
_Avoid_: Control, widget, input

---

**Field Type**:
The kind of a Field (e.g. text, number, date, select, textarea), which decides how it is shown, which properties it accepts and which values are valid. New Field Types can be added.
_Avoid_: Component type, input type, widget

---

**Custom Field**:
A Field shown only to some Customers, beyond the standard Fields of a Record; its value is kept with the Record as one of its attributes.
_Avoid_: Extra field, extension field, dynamic field

---

**Submission Error**:
The reason the backend refused to create a Record from a Record Form, made of errors tied to specific Fields and errors about the submission as a whole.
_Avoid_: Validation error (for the whole concept), API error, failure

---

**Conflict**:
A Submission Error raised because the Record would duplicate an existing one, e.g. a second Production Order for the same product and date.
_Avoid_: Duplicate error, clash

---

### Customers

**Customer**:
A company using the product. Each Customer may see different Screens, and different Fields on the same Screen.
_Avoid_: Client, tenant, organisation, account

---

### Records

**Record**:
A business fact created by the backend when a Record Form is submitted, e.g. a Production Order or a Quality Inspection.
_Avoid_: Entity, item, entry

---

**Production Order**:
A Record stating that a quantity of a product is to be produced on a given date; at most one per product per date.

---

**Quality Inspection**:
A Record stating the result (approved or rejected) of inspecting a product on a given date; at most one per product per date.
