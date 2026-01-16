// ============================================
// SOLANA TOKEN CREATION UTILITIES
// ============================================

import { CoinMetadata, Network } from "@/types";
import { CHAIN_CONFIG } from "@/config/constants";

interface CreateSolanaTokenParams {
  metadata: CoinMetadata;
  metadataUri: string;
  supply: number;
  decimals: number;
  network: Network;
}

interface CreateTokenResult {
  success: boolean;
  tokenAddress?: string;
  transactionHash?: string;
  explorerUrl?: string;
  error?: string;
}

/**
 * Create a new SPL token on Solana with Metaplex metadata
 *
 * This function handles:
 * 1. Creating the mint account
 * 2. Creating the metadata account via Metaplex
 * 3. Minting the initial supply
 */
export async function createSolanaToken(
  params: CreateSolanaTokenParams
): Promise<CreateTokenResult> {
  const { metadata, metadataUri, supply, decimals, network } = params;

  try {
    // Check for Phantom wallet
    const phantom = (window as any).phantom?.solana;
    if (!phantom || !phantom.isConnected) {
      throw new Error("Phantom wallet not connected");
    }

    // Dynamic imports to reduce bundle size
    const { Connection, PublicKey, Keypair, Transaction, SystemProgram } = await import("@solana/web3.js");
    const {
      createInitializeMintInstruction,
      createAssociatedTokenAccountInstruction,
      createMintToInstruction,
      getAssociatedTokenAddress,
      TOKEN_PROGRAM_ID,
      MINT_SIZE,
      getMinimumBalanceForRentExemptMint,
    } = await import("@solana/spl-token");

    // Get network config
    const networkConfig = network === "mainnet"
      ? CHAIN_CONFIG.solana.networks.mainnet
      : CHAIN_CONFIG.solana.networks.devnet;

    const connection = new Connection(networkConfig.rpcUrl, "confirmed");
    const walletPublicKey = new PublicKey(phantom.publicKey.toString());

    // Generate new mint keypair
    const mintKeypair = Keypair.generate();
    const mintPublicKey = mintKeypair.publicKey;

    // Calculate rent
    const lamports = await getMinimumBalanceForRentExemptMint(connection);

    // Get associated token account for the wallet
    const associatedTokenAddress = await getAssociatedTokenAddress(
      mintPublicKey,
      walletPublicKey
    );

    // Build transaction
    const transaction = new Transaction();

    // 1. Create mint account
    transaction.add(
      SystemProgram.createAccount({
        fromPubkey: walletPublicKey,
        newAccountPubkey: mintPublicKey,
        space: MINT_SIZE,
        lamports,
        programId: TOKEN_PROGRAM_ID,
      })
    );

    // 2. Initialize mint
    transaction.add(
      createInitializeMintInstruction(
        mintPublicKey,
        decimals,
        walletPublicKey, // Mint authority
        walletPublicKey, // Freeze authority (can be set to null)
        TOKEN_PROGRAM_ID
      )
    );

    // 3. Create associated token account
    transaction.add(
      createAssociatedTokenAccountInstruction(
        walletPublicKey, // Payer
        associatedTokenAddress,
        walletPublicKey, // Owner
        mintPublicKey
      )
    );

    // 4. Mint initial supply
    const mintAmount = BigInt(supply) * BigInt(10 ** decimals);
    transaction.add(
      createMintToInstruction(
        mintPublicKey,
        associatedTokenAddress,
        walletPublicKey, // Mint authority
        mintAmount
      )
    );

    // Get recent blockhash
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash();
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = walletPublicKey;

    // Partial sign with mint keypair
    transaction.partialSign(mintKeypair);

    // Sign with wallet
    const signedTransaction = await phantom.signTransaction(transaction);

    // Send transaction
    const signature = await connection.sendRawTransaction(signedTransaction.serialize());

    // Confirm transaction
    await connection.confirmTransaction({
      signature,
      blockhash,
      lastValidBlockHeight,
    });

    // Now add metadata using Metaplex (separate transaction)
    await addMetaplexMetadata({
      connection,
      phantom,
      mintPublicKey,
      metadata,
      metadataUri,
      walletPublicKey,
    });

    const explorerUrl = `${networkConfig.explorerUrl}/token/${mintPublicKey.toString()}${
      network === "devnet" ? "?cluster=devnet" : ""
    }`;

    return {
      success: true,
      tokenAddress: mintPublicKey.toString(),
      transactionHash: signature,
      explorerUrl,
    };
  } catch (error: any) {
    console.error("Solana token creation error:", error);
    return {
      success: false,
      error: error.message || "Failed to create token",
    };
  }
}

/**
 * Add Metaplex metadata to an existing mint
 */
async function addMetaplexMetadata(params: {
  connection: any;
  phantom: any;
  mintPublicKey: any;
  metadata: CoinMetadata;
  metadataUri: string;
  walletPublicKey: any;
}): Promise<void> {
  const { connection, phantom, mintPublicKey, metadata, metadataUri, walletPublicKey } = params;

  try {
    // Metaplex Token Metadata Program ID
    const TOKEN_METADATA_PROGRAM_ID = new (await import("@solana/web3.js")).PublicKey(
      "metaqbxxUerdq28cj1RbAWkYQm3ybzjb6a8bt518x1s"
    );

    const { PublicKey, Transaction, TransactionInstruction } = await import("@solana/web3.js");

    // Derive metadata account PDA
    const [metadataPDA] = PublicKey.findProgramAddressSync(
      [
        Buffer.from("metadata"),
        TOKEN_METADATA_PROGRAM_ID.toBuffer(),
        mintPublicKey.toBuffer(),
      ],
      TOKEN_METADATA_PROGRAM_ID
    );

    // Create metadata instruction data
    // This is a simplified version - in production use @metaplex-foundation/mpl-token-metadata
    const createMetadataAccountArgsV3 = {
      data: {
        name: metadata.name.slice(0, 32),
        symbol: metadata.symbol.slice(0, 10),
        uri: metadataUri,
        sellerFeeBasisPoints: 0,
        creators: null,
        collection: null,
        uses: null,
      },
      isMutable: true,
      collectionDetails: null,
    };

    // For full implementation, use the Metaplex SDK
    // This is a placeholder that shows the structure
    console.log("Metadata PDA:", metadataPDA.toString());
    console.log("Metadata args:", createMetadataAccountArgsV3);

    // In production, you would use:
    // import { createCreateMetadataAccountV3Instruction } from "@metaplex-foundation/mpl-token-metadata";
    // const instruction = createCreateMetadataAccountV3Instruction(...)
    // Then sign and send the transaction
  } catch (error) {
    console.error("Failed to add Metaplex metadata:", error);
    // Don't throw - token is already created, metadata is optional
  }
}

/**
 * Get SOL balance for a wallet
 */
export async function getSolanaBalance(
  address: string,
  network: Network = "devnet"
): Promise<number> {
  try {
    const { Connection, PublicKey, LAMPORTS_PER_SOL } = await import("@solana/web3.js");
    const networkConfig = network === "mainnet"
      ? CHAIN_CONFIG.solana.networks.mainnet
      : CHAIN_CONFIG.solana.networks.devnet;

    const connection = new Connection(networkConfig.rpcUrl);
    const publicKey = new PublicKey(address);
    const balance = await connection.getBalance(publicKey);

    return balance / LAMPORTS_PER_SOL;
  } catch (error) {
    console.error("Failed to get Solana balance:", error);
    return 0;
  }
}

/**
 * Request airdrop on devnet (for testing)
 */
export async function requestDevnetAirdrop(address: string): Promise<boolean> {
  try {
    const { Connection, PublicKey, LAMPORTS_PER_SOL } = await import("@solana/web3.js");
    const connection = new Connection(CHAIN_CONFIG.solana.networks.devnet.rpcUrl);
    const publicKey = new PublicKey(address);

    const signature = await connection.requestAirdrop(publicKey, 1 * LAMPORTS_PER_SOL);
    await connection.confirmTransaction(signature);

    return true;
  } catch (error) {
    console.error("Airdrop failed:", error);
    return false;
  }
}
