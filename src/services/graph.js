// ----------------------------------------------------------------------------
// Copyright (c) Ben Coleman, 2020
// Licensed under the MIT License.
//
// Set of methods to call the beta Microsoft Graph API, using REST and fetch
// Requires auth.js
// ----------------------------------------------------------------------------

import auth from "./auth";

const GRAPH_BASE = "https://graph.microsoft.com/v1.0";
const GRAPH_SCOPES = ["user.read", "user.readbasic.all", "Contacts.ReadWrite"];

let accessToken;

export default {
  //
  // Get details of user, and return as JSON
  // https://docs.microsoft.com/en-us/graph/api/user-get?view=graph-rest-1.0&tabs=http#response-1
  //
  async getSelf() {
    let resp = await callGraph("/me");
    if (resp) {
      let data = await resp.json();
      return data;
    }
  },

  //
  // Get user's photo and return as a blob object URL
  // https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL
  //
  async getPhoto() {
    let resp = await callGraph("/me/photos/240x240/$value");
    if (resp) {
      let blob = await resp.blob();
      return URL.createObjectURL(blob);
    }
  },

  //
  // Search for users
  // https://developer.mozilla.org/en-US/docs/Web/API/URL/createObjectURL
  //
  async searchUsers(searchString, max = 50) {
    let resp = await callGraph(
      `/users?$filter=startswith(displayName, '${searchString}') or startswith(userPrincipalName, '${searchString}')&$top=${max}`
    );
    if (resp) {
      let data = await resp.json();
      return data;
    }
  },
  async getContacts(folderID) {
    let contacts = [];
    let urlLink = `/me/contactFolders/${folderID}/contacts`;
    let condition;
    let i = 1;
    do {
      let resp = await callGraph(urlLink);
      if (resp) {
        let data = await resp.json();
        contacts.push(data.value);
        condition = data.hasOwnProperty("@odata.nextLink");
        if (condition) {
          urlLink = `/me/contactFolders/${folderID}/contacts?%24skip=${10 * i}`;
        }
      }
      i = i + 1;
    } while (condition);
    //console.log(contacts.flat());

    return contacts.flat();
  },
  async getContactFolderRetention() {
    let resp = await callGraph("/me/contactFolders");
    console.log(resp);
    if (resp) {
      let data = await resp.json();

      console.log(data);
      return data.value.filter(function (t) {
        return t.displayName.includes("Retention contacts");
      });
    }
  },
  async createContact(
    contact = { contractor: "", emailAddress: "" },
    folderID
  ) {
    const newContact = {
      givenName: contact.contractor,
      emailAddresses: [
        {
          address: contact.emailAddress
        }
      ]
    };

    let resp = await callGraph(
      `/me/contactFolders/${folderID}/contacts`,
      "POST",
      newContact
    );
    if (resp) {
      let data = await resp.json();
      return data;
    }
  },
  /*async createContactFolder() {
    const contactFolder = {
      parentFolderId:
        "AQMkAGQwMTdhZGI0LTRiMjMtNGMzNy04N2FkLTZiNWVkNGRhZmIyYwAuAAADB7EG3u2T00uwXaqGRHZGNQEAOPA3l_simE_ttgO1S5TPkwAAAgEIAAAA",
      displayName: "Retention List"
    };
    let resp = await callGraph("/me/contactFolders", "POST", contactFolder);
    if (resp) {
      let data = await resp.json();
      return data;
    }
  },*/
  async editContact(
    contact = {
      id: "",
      contractor: "",
      emailAddresses: [{ address: "" }]
    },
    folderID
  ) {
    let resp = await callGraph(
      `/me/contactFolders/${folderID}/contacts/${contact.id}`,
      "PATCH",
      contact
    );
    if (resp) {
      let data = await resp.json();
      return data;
    }
  },
  async removeContact(contactID, folderID) {
    let resp = await callGraph(
      `/me/contactFolders/${folderID}/contacts/${contactID}`,
      "DELETE"
    );

    return resp;
  },
  async sendEmail(emailMessage) {
    let resp = await callGraph(`/me/sendMail`, "POST", emailMessage);

    return resp;
  },
  //
  // Accessor for access token, only included for demo purposes
  //
  getAccessToken() {
    return accessToken;
  }
};

//
// Common fetch wrapper (private)
//
async function callGraph(apiPath, fetchType = "get", body = {}) {
  // Acquire an access token to call APIs (like Graph)
  // Safe to call repeatedly as MSAL caches tokens locally
  let resp;
  accessToken = await auth.acquireToken(GRAPH_SCOPES);
  switch (fetchType) {
    case "POST":
      resp = await fetch(`${GRAPH_BASE}${apiPath}`, {
        method: "POST",
        headers: {
          authorization: `bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      break;
    case "PATCH":
      resp = await fetch(`${GRAPH_BASE}${apiPath}`, {
        method: "PATCH",
        headers: {
          authorization: `bearer ${accessToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });
      break;
    case "DELETE":
      resp = await fetch(`${GRAPH_BASE}${apiPath}`, {
        method: "DELETE",
        headers: {
          authorization: `bearer ${accessToken}`
        }
      });
      break;
    default:
      resp = await fetch(`${GRAPH_BASE}${apiPath}`, {
        headers: { authorization: `bearer ${accessToken}` }
      });
  }
  if (!resp.ok) {
    throw new Error(
      `Call to ${GRAPH_BASE}${apiPath} failed: ${resp.statusText}`
    );
  }

  return resp;
}
