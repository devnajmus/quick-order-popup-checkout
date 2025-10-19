/**
 * Quick Order Popup Checkout scripts - FIXED VARIATION PRICES
 */

jQuery(function ($) {
  "use strict";

  // Cart model
  const cart = {
    items: [],
    subtotal: 0,
    shipping: 0,
    total: 0,
  };

  // Initialize
  function init() {
    bindEvents();
  }

  // Bind event handlers
  function bindEvents() {
    $(document).on("click", ".qopc-quick-order-btn", openPopup);
    $(document).on("click", ".qopc-close, .qopc-cancel", closePopup);
    $(document).on("click", ".qopc-popup", function (e) {
      if ($(e.target).is(".qopc-popup")) closePopup();
    });
    $(document).on("click", ".qopc-qty-btn.plus", increaseQuantity);
    $(document).on("click", ".qopc-qty-btn.minus", decreaseQuantity);
    $(document).on("change", ".qopc-quantity", updateQuantity);
    $(document).on("click", ".qopc-remove-product", removeProduct);
    $(document).on("change", "#qopc-shipping-method", updateShipping);
    $(document).on("submit", "#qopc-order-form", handleSubmit);
    $(document).on("click", ".qopc-place-order", function (e) {
      const $btn = $(this);
      if ($btn.prop("disabled")) return;
      $("#qopc-order-form").trigger("submit");
    });
  }

  // Open popup
  function openPopup(e) {
    e && e.preventDefault();
    const $btn = $(this);
    const productId = $btn.data("product-id");
    const productType = $btn.data("product-type") || "simple";
    console.log(
      "🛒 Opening popup for product:",
      productId,
      "Type:",
      productType
    );

    if (!productId) {
      console.error("❌ No product ID provided");
      return;
    }

    const product = {
      id: String(productId),
      id_raw: productId,
      type: productType,
      title: $btn.data("product-title") || "",
      price: parseFloat($btn.data("product-price") || 0) || 0,
      priceFormatted: $btn.data("product-price-formatted") || null,
      image: $btn.data("product-image-url") || "",
      quantity: 1,
      variation_id: 0,
      variation_valid: false,
      original_title: $btn.data("product-title") || "",
      original_price: parseFloat($btn.data("product-price") || 0) || 0,
    };

    // Show popup
    $("#qopc-popup").fadeIn(200);
    $("body").addClass("qopc-open");

    // For variable products
    if (product.type === "variable") {
      console.log("🔄 Adding variable product:", product);
      fetchVariationsAndRender(product.id_raw, function () {
        const existing = cart.items.find(
          (it) => String(it.id) === String(product.id)
        );
        if (existing) {
          existing.quantity += 1;
        } else {
          cart.items.push(product);
        }
        updateProductList();
        updateTotals();
        updatePlaceOrderButton();
      });
    } else {
      // Simple product
      const existing = cart.items.find(
        (it) => String(it.id) === String(product.id)
      );
      if (existing) {
        existing.quantity += 1;
      } else {
        cart.items.push(product);
      }
      updateProductList();
      updateTotals();
      updatePlaceOrderButton();
    }
  }

  // Update product list
  function updateProductList() {
    const $list = $("#qopc-product-list");
    $list.empty();

    cart.items.forEach((item, index) => {
      const rowTotal =
        (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0);

      let variationInfo = "";
      let statusClass = "";
      let displayTitle = item.title;

      if (item.type === "variable") {
        if (
          item.variation_attributes &&
          Object.values(item.variation_attributes).some((val) => val !== "")
        ) {
          // Build variation description from selected attributes
          const attrDisplay = [];
          Object.keys(item.variation_attributes).forEach((attrKey) => {
            const attrValue = item.variation_attributes[attrKey];
            if (attrValue && attrValue !== "") {
              const attrName = attrKey
                .replace(/(^attribute_pa_|^attribute_)/i, "")
                .replace(/_/g, " ");
              attrDisplay.push(`${attrName}: ${attrValue}`);
            }
          });

          variationInfo =
            '<div class="qopc-variation-info">' +
            attrDisplay.join(", ") +
            "</div>";
          statusClass = item.variation_valid
            ? "qopc-variation-valid"
            : "qopc-variation-invalid";
        } else {
          variationInfo =
            '<div class="qopc-variation-info qopc-variation-required">Please select variation</div>';
          statusClass = "qopc-variation-required";
          displayTitle = item.original_title;
        }
      }

      const $row = $(
        '<div class="qopc-product-row ' +
          statusClass +
          '" data-product-id="' +
          item.id +
          '" data-product-raw-id="' +
          item.id_raw +
          '" data-item-index="' +
          index +
          '">' +
          '  <div class="qopc-product-image"><img src="' +
          (item.image || "") +
          '" alt="' +
          escapeHtml(displayTitle) +
          '"></div>' +
          '  <div class="qopc-product-info">' +
          "    <h5 class='qopc-product-title'>" +
          escapeHtml(displayTitle) +
          "</h5>" +
          variationInfo +
          '    <div class="qopc-product-price">' +
          formatPrice(item.price) +
          "</div>" +
          "  </div>" +
          '  <div class="qopc-quantity-wrapper">' +
          '    <button type="button" class="qopc-qty-btn minus">-</button>' +
          '    <input type="number" class="qopc-quantity" value="' +
          (item.quantity || 1) +
          '" min="1" max="999">' +
          '    <button type="button" class="qopc-qty-btn plus">+</button>' +
          "  </div>" +
          '  <div class="qopc-row-total">' +
          formatPrice(rowTotal) +
          "</div>" +
          '  <button type="button" class="qopc-remove-product">&times;</button>' +
          "</div>"
      );

      $list.append($row);
    });
  }

  // Quantity functions
  function increaseQuantity() {
    const $row = $(this).closest(".qopc-product-row");
    const $input = $row.find(".qopc-quantity");
    $input.val(Math.max(1, parseInt($input.val() || 0) + 1)).trigger("change");
  }

  function decreaseQuantity() {
    const $row = $(this).closest(".qopc-product-row");
    const $input = $row.find(".qopc-quantity");
    const v = parseInt($input.val() || 0);
    if (v > 1) $input.val(v - 1).trigger("change");
  }

  function updateQuantity() {
    const $row = $(this).closest(".qopc-product-row");
    const id = String($row.data("product-id"));
    const rawId = $row.data("product-raw-id");
    const itemIndex = $row.data("item-index");

    let val = parseInt($(this).val(), 10);
    if (isNaN(val) || val < 1) val = 1;
    $(this).val(val);

    const item =
      cart.items[itemIndex] ||
      cart.items.find(
        (it) => String(it.id) === id || String(it.id_raw) === String(rawId)
      );
    if (item) {
      item.quantity = val;
      updateProductList(); // Complete refresh to ensure price updates
      updateTotals();
    }
  }

  function removeProduct() {
    const $row = $(this).closest(".qopc-product-row");
    const id = String($row.data("product-id"));
    const rawId = $row.data("product-raw-id");

    cart.items = cart.items.filter(
      (it) => String(it.id) !== id && String(it.id_raw) !== String(rawId)
    );
    $row.fadeOut(200, function () {
      $(this).remove();
      updateTotals();
      updatePlaceOrderButton();

      // Clear variation selectors if no variable products
      const hasVariableProducts = cart.items.some(
        (it) => it.type === "variable"
      );
      if (!hasVariableProducts) {
        $("#qopc-variation-selectors").empty();
      }
    });
  }

  function updateShipping() {
    const cost = parseFloat($(this).find(":selected").data("cost") || 0) || 0;
    cart.shipping = cost;
    $(".qopc-shipping-amount").text(formatPrice(cost));
    updateTotals();
  }

  function updateTotals() {
    // Recalculate everything from scratch
    cart.subtotal = 0;

    cart.items.forEach((item, index) => {
      const itemTotal =
        (parseFloat(item.price) || 0) * (parseInt(item.quantity) || 0);
      cart.subtotal += itemTotal;
      console.log(
        `💰 Item ${index}: ${item.title} - Price: ${item.price}, Qty: ${item.quantity}, Total: ${itemTotal}`
      );
    });

    const $sel = $("#qopc-shipping-method");
    if ($sel.length) {
      cart.shipping =
        parseFloat($sel.find(":selected").data("cost") || cart.shipping || 0) ||
        0;
    }

    cart.total = cart.subtotal + (cart.shipping || 0);

    console.log(
      "🎯 FINAL TOTALS - Subtotal:",
      cart.subtotal,
      "Shipping:",
      cart.shipping,
      "Total:",
      cart.total
    );

    $(".qopc-subtotal-amount").text(formatPrice(cart.subtotal));
    $(".qopc-shipping-amount").text(formatPrice(cart.shipping));
    $(".qopc-total-amount").text(formatPrice(cart.total));
  }

  // Fetch variations with detailed price logging
  function fetchVariationsAndRender(productId, callback) {
    const ajaxUrl =
      typeof qopcAjax !== "undefined" && qopcAjax.ajaxurl
        ? qopcAjax.ajaxurl
        : typeof qopcData !== "undefined" && qopcData.ajaxurl
        ? qopcData.ajaxurl
        : "/wp-admin/admin-ajax.php";

    console.log("📡 Fetching variations for product:", productId);
    console.log("🔐 Nonce:", qopcAjax?.nonce || qopcData?.nonce);
    console.log("🌐 AJAX URL:", ajaxUrl);

    $.post(
      ajaxUrl,
      {
        action: "qopc_get_variations",
        product_id: productId,
        nonce: qopcAjax?.nonce || qopcData?.nonce,
      },
      function (res) {
        console.log("📦 FULL Variations response:", res);
        if (res && res.success && res.data) {
          console.log("✅ Variations loaded - DETAILED PRICE INFO:");
          console.log("📋 Attributes:", res.data.attributes);
          console.log("📋 Variations:", res.data.variations);
          console.log("📋 Product Title:", res.data.product_title);
          console.log("📋 Product ID:", res.data.product_id);

          renderVariationSelectors(
            productId,
            res.data.attributes,
            res.data.variations
          );
          if (callback) callback();
        } else {
          console.error(
            "❌ Failed to load variations:",
            res?.data?.message || "No data returned"
          );
          $("#qopc-variation-selectors").empty();
          if (callback) callback();
        }
      }
    ).fail(function (xhr, status, error) {
      console.error("❌ AJAX error:", status, error, xhr.responseText);
      $("#qopc-variation-selectors").empty();
      if (callback) callback();
    });
  }

  function renderVariationSelectors(productId, attributes, variations) {
    const $wrap = $("#qopc-variation-selectors");
    $wrap.empty();

    if (!attributes || Object.keys(attributes).length === 0) {
      console.log("❌ No attributes found");
      $wrap.append(
        '<div class="qopc-error">No variations available for this product.</div>'
      );
      return;
    }

    console.log("🎯 Rendering variation selectors for product:", productId);
    console.log("📋 Available variations with prices:", variations);

    // Build selectors
    Object.keys(attributes).forEach((attr) => {
      const options = attributes[attr];
      const id = `qopc_attr_${attr.replace(/[^a-z0-9_-]/gi, "_")}`;
      const label = attr
        .replace(/(^attribute_pa_|^attribute_)/i, "")
        .replace(/_/g, " ");
      const $field = $(
        `<div class="qopc-form-group qopc-variation-group"><label for="${id}">${label}</label></div>`
      );
      const $select = $(
        `<select id="${id}" name="${attr}" class="qopc-variation-select"><option value="">Select ${label}</option></select>`
      );

      options.forEach((opt) => {
        const value =
          opt && typeof opt === "object" && opt.slug ? opt.slug : String(opt);
        const text =
          opt && typeof opt === "object" && opt.label ? opt.label : String(opt);
        $select.append($("<option></option>").attr("value", value).text(text));
      });

      $field.append($select);
      $wrap.append($field);
    });

    // COMPLETELY REWRITTEN: Better variation matching
    function findMatchingVariation(selected) {
      console.log("🔍 Looking for variation with selected:", selected);

      if (!variations || !variations.length) {
        console.log("❌ No variations available");
        return null;
      }

      // DEEP DEBUG: Log all variations with their attributes
      console.log("🔎 ALL VARIATIONS DETAILS:");
      variations.forEach((v, index) => {
        console.log(
          `   Variation ${index}: ID=${v.variation_id}, Price=${v.price}, Attributes=`,
          v.attributes
        );
      });

      // Method 1: Find EXACT matching variation
      for (const v of variations) {
        let exactMatch = true;

        for (const attrKey in selected) {
          const selectedValue = selected[attrKey];
          const variationValue =
            v.attributes && v.attributes[attrKey] ? v.attributes[attrKey] : "";

          console.log(
            `   🔍 Comparing: ${attrKey} - Selected: "${selectedValue}" vs Variation: "${variationValue}"`
          );

          // For exact match, variation must have the same value for each attribute
          if (selectedValue !== variationValue) {
            exactMatch = false;
            console.log(`   ❌ No match for ${attrKey}`);
            break;
          }
        }

        if (exactMatch) {
          console.log("🎉 Found EXACT matching variation:", {
            variation_id: v.variation_id,
            attributes: v.attributes,
            price: v.price,
            display_price: v.display_price,
          });
          return v;
        }
      }

      console.log("❌ No exact match found, trying partial matching...");

      // Method 2: Find variations with ANY matching (fallback)
      // This handles cases where variation attributes might be empty or "any"
      let bestMatch = null;

      for (const v of variations) {
        let allAttributesMatch = true;

        for (const attrKey in selected) {
          const selectedValue = selected[attrKey];
          const variationValue =
            v.attributes && v.attributes[attrKey] ? v.attributes[attrKey] : "";

          // If variation has a specific value for this attribute, it must match
          if (
            variationValue !== "" &&
            variationValue !== null &&
            variationValue !== undefined
          ) {
            if (selectedValue !== variationValue) {
              allAttributesMatch = false;
              break;
            }
          }
          // If variation has empty value for this attribute, it means "any" - so it matches
        }

        if (allAttributesMatch) {
          console.log("🎉 Found PARTIAL matching variation:", {
            variation_id: v.variation_id,
            attributes: v.attributes,
            price: v.price,
            display_price: v.display_price,
          });
          bestMatch = v;
          break; // Use first match
        }
      }

      if (!bestMatch) {
        console.log("❌ No matching variation found at all");
        console.log("📋 Available variations:", variations);
        console.log("🎯 Selected attributes:", selected);
      }

      return bestMatch;
    }

    function applyMatchedVariation(matched, productId, selectedAttributes) {
      console.log("🔄 Applying matched variation:", matched);

      // Find the cart item - use both id and id_raw for better matching
      const cartItem = cart.items.find(
        (it) =>
          String(it.id_raw) === String(productId) ||
          String(it.id) === String(productId)
      );

      if (!cartItem) {
        console.log("❌ Cart item not found for product:", productId);
        return;
      }

      if (!matched) {
        console.log("❌ No variation matched - resetting to default");
        cartItem.variation_valid = false;
        cartItem.variation_id = 0;
        cartItem.variation_attributes = {};
        cartItem.price = cartItem.original_price || 0;
        cartItem.title = cartItem.original_title || cartItem.title;
      } else {
        // Update cart item with variation data
        cartItem.variation_id = matched.variation_id;
        cartItem.variation_attributes = { ...selectedAttributes };

        // FIXED: Use the correct variation price - parse it properly
        const newPrice = parseFloat(
          matched.display_price || matched.price || cartItem.original_price || 0
        );
        console.log(
          "💰 PRICE UPDATE - Changing from",
          cartItem.price,
          "to",
          newPrice
        );

        cartItem.price = newPrice;

        // Build title from SELECTED attributes
        const attrDisplay = [];
        Object.keys(selectedAttributes).forEach((attrKey) => {
          const attrValue = selectedAttributes[attrKey];
          if (attrValue && attrValue !== "") {
            const attrName = attrKey
              .replace(/(^attribute_pa_|^attribute_)/i, "")
              .replace(/_/g, " ");
            attrDisplay.push(`${attrName}: ${attrValue}`);
          }
        });

        if (attrDisplay.length > 0) {
          cartItem.title =
            cartItem.original_title + " - " + attrDisplay.join(", ");
        } else {
          cartItem.title = cartItem.original_title;
        }

        cartItem.image =
          matched.image && matched.image.src
            ? matched.image.src
            : cartItem.image;
        cartItem.variation_valid = matched.is_in_stock !== false;

        console.log("✅ Variation applied - FINAL DATA:", {
          title: cartItem.title,
          price: cartItem.price,
          variation_id: cartItem.variation_id,
          variation_valid: cartItem.variation_valid,
        });
      }

      // FIXED: Force complete UI update with proper price refresh
      updateProductList(); // This will recreate all rows with updated prices
      updateTotals(); // This will recalculate all totals
      updatePlaceOrderButton();

      // Additional debug to verify price update
      console.log(
        "🔍 VERIFICATION - Cart item price after update:",
        cartItem.price
      );
      console.log("🔍 VERIFICATION - Cart subtotal:", cart.subtotal);
    }

    // Handle selection changes
    $wrap.find(".qopc-variation-select").on("change", function () {
      const selected = {};
      $wrap.find(".qopc-variation-select").each(function () {
        const val = $(this).val();
        const key = $(this).attr("name");
        if (val) selected[key] = val;
      });

      console.log("🔄 Selection changed:", selected);

      // Check if all attributes are selected
      const allSelected =
        Object.keys(selected).length === Object.keys(attributes).length;
      console.log("📊 All attributes selected:", allSelected);

      if (!allSelected) {
        console.log("❌ Not all attributes selected yet");
        applyMatchedVariation(null, productId, selected);
        return;
      }

      const matched = findMatchingVariation(selected);
      applyMatchedVariation(matched, productId, selected);
    });
  }

  function updatePlaceOrderButton() {
    const hasItems = cart.items.length > 0;
    const allVariationsValid = cart.items.every(
      (it) => it.type !== "variable" || (it.variation_valid && it.variation_id)
    );

    const isDisabled = !hasItems || !allVariationsValid;

    $(".qopc-place-order").prop("disabled", isDisabled);
  }

  // Submit order
  function handleSubmit(e) {
    e.preventDefault();
    console.log("🚀 Submitting order...");

    // Get form values
    const shippingMethod = $("#qopc-shipping-method").val();
    const paymentMethod = $('input[name="qopc_payment_method"]:checked').val();
    const name = $("#qopc-name").val().trim();
    const phone = $("#qopc-phone").val().trim();
    const address = $("#qopc-address").val().trim();
    const email = $("#qopc-email").val().trim();

    // Validation
    const missingFields = [];
    if (!name) missingFields.push("Name");
    if (!phone) missingFields.push("Phone");
    if (!address) missingFields.push("Address");
    if (!shippingMethod) missingFields.push("Shipping Method");
    if (!paymentMethod) missingFields.push("Payment Method");

    if (missingFields.length > 0) {
      alert(`Please complete: ${missingFields.join(", ")}`);
      return;
    }

    if (cart.items.length === 0) {
      alert("Please add at least one product");
      return;
    }

    const invalidVariations = cart.items.filter(
      (it) =>
        it.type === "variable" && (!it.variation_valid || !it.variation_id)
    );
    if (invalidVariations.length > 0) {
      const productNames = invalidVariations.map((it) => it.title).join(", ");
      alert(`Please select variations for: ${productNames}`);
      return;
    }

    // Prepare payload
    const itemsPayload = cart.items.map((it) => ({
      id: it.id_raw,
      quantity: it.quantity,
      price: it.price,
      product_type: it.type,
      ...(it.type === "variable" &&
        it.variation_id && {
          variation_id: it.variation_id,
          variation_attributes: it.variation_attributes || {},
        }),
    }));

    const nonce =
      $("#qopc-nonce").val() ||
      (typeof qopcData !== "undefined" && qopcData.nonce
        ? qopcData.nonce
        : "") ||
      (typeof qopcAjax !== "undefined" && qopcAjax.nonce ? qopcAjax.nonce : "");

    const payload = {
      action: "qopc_process_order",
      nonce: nonce,
      customer: { name, phone, email, address },
      order: {
        items: itemsPayload,
        shipping_method: shippingMethod,
        payment_method: paymentMethod,
        subtotal: cart.subtotal,
        shipping: cart.shipping,
        total: cart.total,
      },
    };

    console.log("📦 Order payload:", payload);

    const ajaxUrl =
      typeof qopcAjax !== "undefined" && qopcAjax.ajaxurl
        ? qopcAjax.ajaxurl
        : typeof qopcData !== "undefined" && qopcData.ajaxurl
        ? qopcData.ajaxurl
        : "/wp-admin/admin-ajax.php";

    const $submitBtn = $(".qopc-place-order");
    const originalText = $submitBtn.text();
    $submitBtn.prop("disabled", true).text("Placing Order...");

    $.ajax({
      url: ajaxUrl,
      type: "POST",
      data: payload,
      dataType: "json",
      timeout: 30000,
    })
      .done((response) => {
        console.log("✅ Server response:", response);
        if (response.success) {
          alert(`ID: ${response.order_id || "N/A"}`);
          resetForm();
          closePopup();
        } else {
          const errorMessage =
            response.data?.message || "Failed to place order";
          alert(`Order failed: ${errorMessage}`);
        }
      })
      .fail((xhr, status, error) => {
        console.error("❌ AJAX error:", status, error);
        alert("An error occurred while placing the order.");
      })
      .always(() => {
        $submitBtn.prop("disabled", false).text(originalText);
      });
  }

  // Helper functions
  function escapeHtml(str) {
    if (!str && str !== 0) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  function resetForm() {
    $("#qopc-order-form")[0].reset();
    cart.items = [];
    cart.subtotal = 0;
    cart.shipping = 0;
    cart.total = 0;
    $("#qopc-product-list").empty();
    $("#qopc-variation-selectors").empty();
    $("#qopc-selected-variation-id").remove();
    updateTotals();
    $(".qopc-place-order").prop("disabled", false);
  }

  function closePopup() {
    $("#qopc-popup").fadeOut(200);
    $("body").removeClass("qopc-open");
    $("body").css("padding-right", "");
  }

  function formatPrice(price) {
    price = parseFloat(price) || 0;
    const data =
      typeof qopcData !== "undefined"
        ? qopcData
        : typeof woocommerce_params !== "undefined"
        ? woocommerce_params
        : null;

    if (typeof accounting !== "undefined") {
      if (data) {
        return accounting.formatMoney(price, {
          symbol: data.currency_symbol || "$",
          decimal: data.decimal_separator || ".",
          thousand: data.thousand_separator || ",",
          precision: parseInt(data.decimals) || 2,
          format: data.price_format || "%s%v",
        });
      }
      return accounting.formatMoney(price, { symbol: "$", precision: 2 });
    }
    return price.toFixed(2);
  }

  // Initialize
  $(function () {
    cart.items = [];
    cart.subtotal = 0;
    cart.shipping = 0;
    cart.total = 0;
    init();

    const $sel = $("#qopc-shipping-method").find(":selected");
    if ($sel.length) {
      cart.shipping = parseFloat($sel.data("cost") || 0) || 0;
      updateTotals();
    }
  });
})(jQuery);
